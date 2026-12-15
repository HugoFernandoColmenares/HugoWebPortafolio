import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) {
    throw new Error(message);
  }
}

interface ToolResult {
  isError?: boolean;
  content: { type: string; text?: string }[];
  structuredContent?: Record<string, unknown>;
}

async function call(client: Client, name: string, args: Record<string, unknown>): Promise<ToolResult> {
  const result = await client.callTool({ name, arguments: args });
  return result as ToolResult;
}

async function main(): Promise<void> {
  const transport = new StdioClientTransport({
    command: process.execPath,
    args: ['--import', 'tsx', path.join(root, 'mcp', 'server.ts')],
    cwd: root,
    stderr: 'inherit',
  });
  const client = new Client({ name: 'web-portafolio-smoke', version: '1.0.0' });
  await client.connect(transport);

  try {
    const listed = await client.listTools();
    const names = listed.tools.map(tool => tool.name).sort();
    assert(
      names.join(',') === 'portfolio_get_overview,portfolio_get_project,portfolio_search_projects',
      `Unexpected tools: ${names.join(', ')}`,
    );

    const overview = await call(client, 'portfolio_get_overview', { language: 'en' });
    assert(!overview.isError, overview.content.map(item => item.text).join('\n'));
    const profile = overview.structuredContent;
    assert(profile?.['email'] && profile['full_name'] === 'Hugo Fernando Colmenares', 'Overview profile mismatch');
    assert(Array.isArray(profile['services']) && profile['services'].length === 3, 'Expected three services');
    assert(Array.isArray(profile['routes']) && (profile['routes'] as unknown[]).length === 4, 'Expected four public routes');

    const featured = await call(client, 'portfolio_search_projects', {
      language: 'en',
      featured_only: true,
      limit: 8,
    });
    assert(!featured.isError, featured.content.map(item => item.text).join('\n'));
    const featuredRows = featured.structuredContent?.['projects'] as { slug: string; summary: string; href: string }[];
    assert(featuredRows?.some(row => row.slug === 'strikesoft-hub' && /softcombat/i.test(row.summary)), 'Featured index missing StrikeSoft Hub');
    assert(featuredRows.every(row => row.href.includes('/#/projects/')), 'Project href is not a hash route');

    const spanish = await call(client, 'portfolio_get_project', {
      language: 'es',
      slug: 'strikesoft-hub',
      detail: 'full',
    });
    assert(!spanish.isError, spanish.content.map(item => item.text).join('\n'));
    const study = spanish.structuredContent?.['case_study'] as { context?: string } | null;
    assert(study?.context && /Bucaramanga|domingo/i.test(study.context), 'Spanish case study was not returned');

    const hidden = await call(client, 'portfolio_get_project', {
      language: 'en',
      slug: 'desktop-image-organizer',
    });
    assert(hidden.isError === true, 'Hidden project was returned as public');

    const missing = await call(client, 'portfolio_get_project', { language: 'en', slug: 'not-a-real-project' });
    assert(missing.isError === true, 'Missing slug should be an error');
    assert(/portfolio_search_projects/.test(missing.content.map(item => item.text).join(' ')), 'Missing-slug error should tell the agent what to call');

    const docker = await call(client, 'portfolio_search_projects', { language: 'en', query: 'docker', limit: 5 });
    assert(!docker.isError, docker.content.map(item => item.text).join('\n'));
    const dockerRows = docker.structuredContent?.['projects'] as { slug: string }[];
    assert(dockerRows.length > 0, 'Expected at least one docker match');
    for (const row of dockerRows) {
      const detail = await call(client, 'portfolio_get_project', { language: 'en', slug: row.slug, detail: 'summary' });
      assert(!detail.isError, detail.content.map(item => item.text).join('\n'));
      const body = JSON.stringify(detail.structuredContent);
      assert(/docker/i.test(body), `Search hit ${row.slug} does not mention docker in its public copy`);
    }

    let rejected = false;
    try {
      const badLimit = await call(client, 'portfolio_search_projects', { language: 'en', limit: 0 });
      rejected = badLimit.isError === true;
    } catch {
      rejected = true;
    }
    assert(rejected, 'limit 0 should be rejected');

    console.error('MCP smoke checks passed.');
  } finally {
    await client.close();
  }
}

main().catch(error => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});

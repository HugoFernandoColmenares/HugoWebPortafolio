import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { getDefaultEnvironment, StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { forwardedAppEnv, loadProjectEnv, SKIP_DOTENV_ENV } from './catalog.ts';
import { draftsEnabled, retireSmokeDraft } from './drafts.ts';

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

function childEnv(mode: 'dotenv' | 'env'): Record<string, string> {
  const env: Record<string, string> = { ...getDefaultEnvironment() };
  if (mode === 'env') {
    Object.assign(env, forwardedAppEnv(), { [SKIP_DOTENV_ENV]: '1' });
    for (const key of ['MCP_DRAFTS_ENABLED', 'MCP_ADMIN_EMAIL', 'MCP_ADMIN_PASSWORD'] as const) {
      const value = process.env[key];
      if (value) {
        env[key] = value;
      }
    }
  }
  return env;
}

async function check(mode: 'dotenv' | 'env'): Promise<void> {
  const transport = new StdioClientTransport({
    command: process.execPath,
    args: ['--import', 'tsx', path.join(root, 'mcp', 'server.ts')],
    cwd: root,
    env: childEnv(mode),
    stderr: 'inherit',
  });
  const client = new Client({ name: 'web-portafolio-smoke', version: '1.0.0' });
  await client.connect(transport);

  try {
    const listed = await client.listTools();
    const names = listed.tools.map(tool => tool.name).sort();
    assert(
      names.join(',') === 'portfolio_create_draft,portfolio_get_overview,portfolio_get_project,portfolio_search_projects',
      `Unexpected tools: ${names.join(', ')}`,
    );

    const overview = await call(client, 'portfolio_get_overview', {});
    assert(!overview.isError, overview.content.map(item => item.text).join('\n'));
    const profile = overview.structuredContent;
    assert(profile?.['language'] === 'en', 'Omitted language should default to en');
    assert(profile?.['email'] && profile['full_name'] === 'Hugo Fernando Colmenares', 'Overview profile mismatch');
    assert(/English \(B1\)/.test(String(profile['spoken_languages'])), 'Spoken-language copy changed; confirm the B1 label with the owner');

    const featured = await call(client, 'portfolio_search_projects', { featured_only: true, limit: 8 });
    assert(!featured.isError, featured.content.map(item => item.text).join('\n'));
    const featuredRows = featured.structuredContent?.['projects'] as { slug: string; summary: string; href: string; live_url: string | null }[];
    const strike = featuredRows?.find(row => row.slug === 'strikesoft-hub');
    assert(strike && /softcombat/i.test(strike.summary), 'Featured index missing StrikeSoft Hub');
    assert(strike.live_url === 'https://strike-soft-hub.vercel.app/', 'Search cards should include the live URL');
    assert(featuredRows.every(row => row.href.includes('/#/projects/') && !row.href.includes('00000000')), 'Project href should be a readable hash route');

    const spanish = await call(client, 'portfolio_get_project', { language: 'es', slug: 'strikesoft-hub', detail: 'full' });
    assert(!spanish.isError, spanish.content.map(item => item.text).join('\n'));
    const study = spanish.structuredContent?.['case_study'] as { context?: string } | null;
    assert(study?.context && /Bucaramanga|domingo/i.test(study.context), 'Spanish case study was not returned');

    const dojo = await call(client, 'portfolio_get_project', { slug: 'dojo-control' });
    assert(!dojo.isError, dojo.content.map(item => item.text).join('\n'));
    assert(dojo.structuredContent?.['slug'] === 'dojo-control', 'DojoControl should use the readable slug');

    const compacted = await call(client, 'portfolio_get_project', { slug: 'dojocontrol' });
    assert(compacted.isError === true, 'Compacted slug should not silently succeed');
    const compactedText = compacted.content.map(item => item.text).join(' ');
    assert(compactedText.includes('dojo-control'), 'Suggestion should name dojo-control');
    assert(!/desktop-image-organizer|ngo-landing|client-portal/.test(compactedText), 'Suggestions must not name hidden projects');

    const hidden = await call(client, 'portfolio_get_project', { slug: 'desktop-image-organizer' });
    assert(hidden.isError === true, 'Hidden project was returned as public');

    const missing = await call(client, 'portfolio_get_project', { slug: 'not-a-real-project' });
    assert(missing.isError === true, 'Missing slug should be an error');
    assert(/portfolio_search_projects/.test(missing.content.map(item => item.text).join(' ')), 'Missing-slug error should tell the agent what to call');

    const docker = await call(client, 'portfolio_search_projects', { technology: 'docker', limit: 5 });
    assert(!docker.isError, docker.content.map(item => item.text).join('\n'));
    const dockerRows = docker.structuredContent?.['projects'] as { slug: string; technologies: string[]; live_url: string | null }[];
    assert(dockerRows.length > 0, 'Expected at least one docker technology match');
    assert(dockerRows.every(row => row.technologies.some(tech => /docker/i.test(tech))), 'technology filter must match the stack, not the prose');
    assert(dockerRows.every(row => 'live_url' in row), 'Search cards must include live_url');

    let rejected = false;
    try {
      const badLimit = await call(client, 'portfolio_search_projects', { limit: 0 });
      rejected = badLimit.isError === true;
    } catch {
      rejected = true;
    }
    assert(rejected, 'limit 0 should be rejected');

    let badLanguage = false;
    try {
      const result = await call(client, 'portfolio_get_overview', { language: 'fr' });
      badLanguage = result.isError === true;
    } catch {
      badLanguage = true;
    }
    assert(badLanguage, 'language fr should be rejected');

    let invalidDraft = false;
    try {
      const badDraft = await call(client, 'portfolio_create_draft', {
        title: 'No',
        description: 'This description is long enough.',
        image_url: 'http://insecure.example/cover.png',
        technologies: ['Angular'],
        category: 'other',
      });
      invalidDraft = badDraft.isError === true;
    } catch {
      invalidDraft = true;
    }
    assert(invalidDraft, 'A short title or insecure cover must not create a draft');

    if (mode === 'env' && draftsEnabled()) {
      const token = `MCPDraft${Date.now()}`;
      const created = await call(client, 'portfolio_create_draft', {
        title: token,
        description: 'Temporary unpublished draft created by mcp:check and removed at the end.',
        image_url: 'https://freelance-portafolio-beta.vercel.app/og-image.png',
        technologies: ['MCP'],
        category: 'other',
      });
      assert(!created.isError, created.content.map(item => item.text).join('\n'));
      const draft = created.structuredContent as { id?: string; slug?: string; published?: boolean; featured?: boolean; status?: string };
      assert(draft?.published === false && draft.featured === false && draft.status === 'planned', 'Draft was stored as a public project');
      const hidden = await call(client, 'portfolio_search_projects', { query: token, limit: 5 });
      const found = (hidden.structuredContent?.['projects'] as { slug: string }[] | undefined) ?? [];
      assert(!hidden.isError && found.length === 0, 'Unpublished draft showed up in public search');
      const bySlug = await call(client, 'portfolio_get_project', { slug: draft.slug ?? token });
      assert(bySlug.isError === true, 'Unpublished draft was readable by slug');
      await retireSmokeDraft(String(draft.id));
    } else if (!draftsEnabled()) {
      const blocked = await call(client, 'portfolio_create_draft', {
        title: 'Blocked draft',
        description: 'This must not be inserted while draft writes are disabled.',
        image_url: 'https://freelance-portafolio-beta.vercel.app/og-image.png',
        technologies: ['MCP'],
        category: 'other',
      });
      assert(blocked.isError === true, 'Disabled draft tool should fail');
      assert(/MCP_DRAFTS_ENABLED/.test(blocked.content.map(item => item.text).join(' ')), 'Disabled draft error should name the switch');
    }

    console.error(`MCP smoke checks passed (${mode}).`);
  } finally {
    await client.close();
  }
}

async function main(): Promise<void> {
  loadProjectEnv();
  const supabase = forwardedAppEnv();
  if (!supabase['NG_APP_SUPABASE_URL'] || !supabase['NG_APP_SUPABASE_KEY']) {
    throw new Error('Set NG_APP_SUPABASE_URL and NG_APP_SUPABASE_KEY in the environment or in .env, then run npm run mcp:check again.');
  }
  if (existsSync(path.join(root, '.env'))) {
    await check('dotenv');
  }
  await check('env');
}

main().catch(error => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});

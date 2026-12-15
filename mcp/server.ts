#!/usr/bin/env node
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import { loadProjectEnv, loadSnapshot, projectsIn } from './catalog.ts';
import {
  copy,
  detailText,
  matchesQuery,
  overviewText,
  projectHref,
  searchText,
  siteOrigin,
  sortProjects,
  toCard,
  toDetail,
  type ProjectCard,
  type ProjectDetail,
} from './present.ts';
import { ABOUT_STACK, ABOUT_TIMELINE } from '../src/app/core/data/about-profile';
import { SITE } from '../src/app/core/config/site';
import type { Language } from '../src/app/core/models/language.model';
import type { PublicCopyKey } from '../src/app/core/i18n/public-copy';

const languageSchema = z.enum(['en', 'es']).describe('Copy language. en is the source text; es is the Spanish mirror.');
const categorySchema = z.enum(['web-frontend', 'web-backend', 'web-fullstack', 'mobile', 'desktop', 'other']);
const statusSchema = z.enum(['completed', 'in-progress', 'planned']);

const cardSchema = {
  slug: z.string(),
  title: z.string(),
  summary: z.string(),
  category: categorySchema,
  status: statusSchema,
  featured: z.boolean(),
  content_warning: z.boolean(),
  technologies: z.array(z.string()),
  href: z.string(),
};

const detailSchema = {
  ...cardSchema,
  description: z.string(),
  github_url: z.string().nullable(),
  live_url: z.string().nullable(),
  cover_url: z.string().nullable(),
  case_study: z.object({
    context: z.string(),
    built: z.array(z.string()),
    decisions: z.array(z.string()),
    status: z.string(),
  }).nullable(),
  related: z.array(z.object({ label: z.string(), url: z.string() })),
  gallery: z.array(z.object({ alt: z.string(), image_url: z.string() })),
};

const readOnly = {
  readOnlyHint: true,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: true,
} as const;

function fail(message: string) {
  return { isError: true as const, content: [{ type: 'text' as const, text: message }] };
}

function ok(text: string, structuredContent: Record<string, unknown>) {
  return {
    content: [{ type: 'text' as const, text }],
    structuredContent,
  };
}

function label(language: Language, key: string, fallback: string): string {
  const tableKey = key as PublicCopyKey;
  const value = copy(language, tableKey);
  return value || fallback;
}

const server = new McpServer(
  { name: 'web-portafolio', version: '1.0.0' },
  {
    instructions: [
      'Read-only connector for Hugo Colmenares\' public portfolio.',
      'Call portfolio_get_overview for profile, services, contact and routes.',
      'Call portfolio_search_projects to find work, then portfolio_get_project with the slug for a case study.',
      'Do not invent clients, metrics or links that these tools do not return.',
      'Admin, auth and contact-form submission are not available here.',
    ].join(' '),
  },
);

server.registerTool(
  'portfolio_get_overview',
  {
    title: 'Portfolio overview',
    description: [
      'Returns Hugo Colmenares\' public profile: services, availability, timeline, stack, contact channels and site routes.',
      'Use when an agent needs who he is, what he offers, or how to reach him or open the site.',
      'Do not use it to list or describe projects; use portfolio_search_projects instead.',
      'Pass language en or es. Returns profile fields, three services, the about paragraphs, timeline, stack groups, social links and hash routes.',
      'Social links come from Supabase and can be up to 60 seconds old. Email and canonical links always come from the site config. This tool does not send messages.',
    ].join(' '),
    inputSchema: { language: languageSchema },
    outputSchema: {
      language: languageSchema,
      name: z.string(),
      full_name: z.string(),
      email: z.string(),
      availability: z.string(),
      timezone: z.string(),
      spoken_languages: z.string(),
      services: z.array(z.object({ title: z.string(), body: z.string() })),
      about: z.object({ lead: z.string(), paragraphs: z.array(z.string()) }),
      timeline: z.array(z.object({ when: z.string(), title: z.string(), org: z.string() })),
      stack: z.array(z.object({ title: z.string(), items: z.array(z.string()) })),
      links: z.object({
        site: z.string(),
        github: z.string(),
        linkedin: z.string(),
        deviantart: z.string(),
        email: z.string(),
      }),
      social: z.array(z.object({ name: z.string(), platform: z.string(), url: z.string() })),
      social_note: z.string().nullable(),
      routes: z.array(z.object({ id: z.string(), url: z.string() })),
      fetched_at: z.string(),
    },
    annotations: readOnly,
  },
  async ({ language }) => {
    try {
      const snapshot = await loadSnapshot();
      const lang = language;
      const structuredContent = {
        language: lang,
        name: SITE.name,
        full_name: SITE.fullName,
        email: SITE.email,
        availability: copy(lang, 'availability_status'),
        timezone: copy(lang, 'availability_timezone'),
        spoken_languages: copy(lang, 'availability_languages'),
        services: [
          { title: copy(lang, 'service_web_title'), body: copy(lang, 'service_web_body') },
          { title: copy(lang, 'service_api_title'), body: copy(lang, 'service_api_body') },
          { title: copy(lang, 'service_data_title'), body: copy(lang, 'service_data_body') },
        ],
        about: {
          lead: copy(lang, 'about_lead'),
          paragraphs: [copy(lang, 'about_p1'), copy(lang, 'about_p2'), copy(lang, 'about_p3')],
        },
        timeline: ABOUT_TIMELINE.map(entry => ({
          when: [entry.when, entry.whenKey ? label(lang, entry.whenKey, '') : ''].filter(Boolean).join(' ').trim(),
          title: label(lang, entry.title, entry.title),
          org: entry.org ? label(lang, entry.org, entry.orgText ?? '') : (entry.orgText ?? ''),
        })),
        stack: ABOUT_STACK.map(group => ({
          title: label(lang, group.title, group.title),
          items: group.items,
        })),
        links: {
          site: `${siteOrigin()}/#/home`,
          github: SITE.githubUrl,
          linkedin: SITE.linkedinUrl,
          deviantart: SITE.deviantArtUrl,
          email: SITE.email,
        },
        social: snapshot.social,
        social_note: snapshot.socialError,
        routes: ['home', 'projects', 'about', 'contact'].map(id => ({
          id,
          url: `${siteOrigin()}/#/${id}`,
        })),
        fetched_at: snapshot.fetchedAt,
      };
      return ok(overviewText(lang), structuredContent);
    } catch (error) {
      return fail(error instanceof Error ? error.message : 'Failed to load the portfolio overview.');
    }
  },
);

server.registerTool(
  'portfolio_search_projects',
  {
    title: 'Search portfolio projects',
    description: [
      'Searches the public project index (Supabase rows merged with the curation layer, hidden rows removed).',
      'Use when looking for work by topic, technology, category or featured flag. Then call portfolio_get_project with a returned slug.',
      'Do not use it for the biography or contact details; use portfolio_get_overview.',
      'query is optional and matches every word against title, summary, description, slug, category and technologies. category and status are optional enums. featured_only defaults to false. limit is 1-20 (default 8) and offset defaults to 0.',
      'Returns total, the page of cards (slug, title, summary, flags, href) and next_offset. Results can be up to 60 seconds old. content_warning true means an 18+ link.',
      'Example: { "language": "en", "query": "docker python", "limit": 5 }.',
    ].join(' '),
    inputSchema: {
      language: languageSchema,
      query: z.string().trim().max(80).optional().describe('Words that must all appear. Omit to list the index.'),
      category: categorySchema.optional(),
      status: statusSchema.optional(),
      featured_only: z.boolean().default(false),
      limit: z.number().int().min(1).max(20).default(8),
      offset: z.number().int().min(0).max(500).default(0),
    },
    outputSchema: {
      language: languageSchema,
      total: z.number().int(),
      offset: z.number().int(),
      next_offset: z.number().int().nullable(),
      projects: z.array(z.object(cardSchema)),
      fetched_at: z.string(),
    },
    annotations: readOnly,
  },
  async ({ language, query, category, status, featured_only, limit, offset }) => {
    if (!Number.isInteger(limit) || limit < 1 || limit > 20 || !Number.isInteger(offset) || offset < 0) {
      return fail('limit must be an integer from 1 to 20 and offset an integer from 0 to 500. Example: { "language": "en", "query": "docker", "limit": 5 }.');
    }
    try {
      const snapshot = await loadSnapshot();
      const filtered = sortProjects(projectsIn(snapshot, language)).filter(project => {
        if (featured_only && !project.featured) {
          return false;
        }
        if (category && project.category !== category) {
          return false;
        }
        if (status && project.status !== status) {
          return false;
        }
        return matchesQuery(project, query ?? '');
      });
      const projects: ProjectCard[] = filtered.slice(offset, offset + limit).map(toCard);
      const next = offset + projects.length < filtered.length ? offset + projects.length : null;
      const structuredContent = {
        language,
        total: filtered.length,
        offset,
        next_offset: next,
        projects,
        fetched_at: snapshot.fetchedAt,
      };
      const note = offset > 0 && projects.length === 0
        ? `\nOffset ${offset} is past the end. Call again with offset 0.`
        : '';
      return ok(`${searchText(projects, filtered.length, offset)}${note}`, structuredContent);
    } catch (error) {
      return fail(error instanceof Error ? error.message : 'Failed to search projects.');
    }
  },
);

server.registerTool(
  'portfolio_get_project',
  {
    title: 'Get one portfolio project',
    description: [
      'Returns one public project by its slug (for example strikesoft-hub), in the requested language.',
      'Use when the slug is already known from portfolio_search_projects or from a site URL (#/projects/<slug>).',
      'Do not use it to browse; a wrong slug returns an error that names nearby slugs instead of an empty success.',
      'detail summary returns the card plus description and links. detail full also returns the case study, related repos and gallery. Default is summary.',
      'github_url or live_url null means the public site hides that button. content_warning true is adult (18+) material. Data can be up to 60 seconds old.',
      'Example: { "language": "es", "slug": "inventory-ocr", "detail": "full" }.',
    ].join(' '),
    inputSchema: {
      language: languageSchema,
      slug: z.string().trim().min(1).max(80).describe('Public slug, not the database id.'),
      detail: z.enum(['summary', 'full']).default('summary'),
    },
    outputSchema: detailSchema,
    annotations: readOnly,
  },
  async ({ language, slug, detail }) => {
    try {
      const snapshot = await loadSnapshot();
      const projects = projectsIn(snapshot, language);
      const project = projects.find(item => item.slug === slug);
      if (!project) {
        const needle = slug.toLowerCase();
        const near = sortProjects(projects)
          .filter(item => item.slug.includes(needle) || item.title.toLowerCase().includes(needle))
          .slice(0, 3)
          .map(item => item.slug);
        const hint = near.length
          ? ` Nearby slugs: ${near.join(', ')}.`
          : ' Call portfolio_search_projects with a short query, for example { "language": "en", "query": "angular" }.';
        return fail(`No public project with slug "${slug}".${hint}`);
      }
      const full: ProjectDetail = toDetail(project, language);
      const structuredContent = detail === 'full'
        ? full
        : { ...full, case_study: null, related: [], gallery: [] };
      return ok(detailText(structuredContent), structuredContent);
    } catch (error) {
      return fail(error instanceof Error ? error.message : 'Failed to load the project.');
    }
  },
);

async function main(): Promise<void> {
  loadProjectEnv();
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch(error => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});

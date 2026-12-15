#!/usr/bin/env node
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import { loadProjectEnv, loadSnapshot, projectsIn } from './catalog.ts';
import { createDraft } from './drafts.ts';
import {
  copy,
  detailText,
  matchesQuery,
  matchesTechnology,
  overviewText,
  searchText,
  siteOrigin,
  sortProjects,
  toCard,
  toDetail,
  type ProjectCard,
  type ProjectDetail,
} from './present.ts';
import { ABOUT_STACK, ABOUT_TIMELINE } from '../src/app/core/data/about-profile';
import { suggestProjectSlugs } from '../src/app/core/data/project-slug.ts';
import { SITE } from '../src/app/core/config/site';
import { DEFAULT_LANGUAGE, type Language } from '../src/app/core/models/language.model';
import type { PublicCopyKey } from '../src/app/core/i18n/public-copy';

const languageValue = z.enum(['en', 'es']);
const languageSchema = languageValue.default(DEFAULT_LANGUAGE).describe(
  'Copy language. Optional. Defaults to en, the source copy. es returns the Spanish mirror.',
);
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
  live_url: z.string().nullable(),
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

function ok(text: string, structuredContent: object) {
  return {
    content: [{ type: 'text' as const, text }],
    structuredContent: structuredContent as Record<string, unknown>,
  };
}

function label(language: Language, key: string, fallback: string): string {
  const tableKey = key as PublicCopyKey;
  const value = copy(language, tableKey);
  return value || fallback;
}

const server = new McpServer(
  { name: 'web-portafolio', version: '1.1.0' },
  {
    instructions: [
      'Stdio connector for Hugo Colmenares\' public portfolio (read tools plus one disabled-by-default draft tool). It is not an HTTP server.',
      'language defaults to en when omitted. es returns the Spanish mirror.',
      'Call portfolio_get_overview for profile, services, contact and routes.',
      'Call portfolio_search_projects to find work (query, technology, category, status, featured_only). Cards include live_url.',
      'Then call portfolio_get_project with the readable slug. A misspelled slug returns suggestions, never a hidden project.',
      'Do not invent clients, metrics or links that these tools do not return.',
      'portfolio_create_draft stores an unpublished planned project. It never features or publishes. It stays off until MCP_DRAFTS_ENABLED=1 and an ADMIN or MODERATOR login are set. Callers do not pass passwords.',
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
      'language is optional and defaults to en (es for the Spanish mirror). Returns profile fields, three services, the about paragraphs, timeline, stack groups, social links and hash routes.',
      'Social links come from Supabase and can be up to 60 seconds old. Email and canonical links always come from the site config. This tool does not send messages.',
    ].join(' '),
    inputSchema: { language: languageSchema },
    outputSchema: {
      language: languageValue,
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
    const lang = language ?? DEFAULT_LANGUAGE;
    try {
      const snapshot = await loadSnapshot();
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
      'language is optional and defaults to en. query matches every word against title, summary, description, slug, category and technologies. technology matches one stack label (for example docker). category and status are optional enums. featured_only defaults to false. limit is 1-20 (default 8) and offset defaults to 0.',
      'Returns total and a page of cards with slug, title, summary, live_url, flags and href, plus next_offset. Results can be up to 60 seconds old. content_warning true means an 18+ link. Hidden rows are omitted.',
      'Example: { "technology": "docker", "limit": 5 }.',
    ].join(' '),
    inputSchema: {
      language: languageSchema,
      query: z.string().trim().max(80).optional().describe('Words that must all appear. Omit to list the index.'),
      category: categorySchema.optional(),
      status: statusSchema.optional(),
      technology: z.string().trim().min(1).max(40).optional().describe('Substring of one technology label, such as docker or Angular.'),
      featured_only: z.boolean().default(false),
      limit: z.number().int().min(1).max(20).default(8),
      offset: z.number().int().min(0).max(500).default(0),
    },
    outputSchema: {
      language: languageValue,
      total: z.number().int(),
      offset: z.number().int(),
      next_offset: z.number().int().nullable(),
      projects: z.array(z.object(cardSchema)),
      fetched_at: z.string(),
    },
    annotations: readOnly,
  },
  async ({ language, query, category, status, technology, featured_only, limit, offset }) => {
    const lang = language ?? DEFAULT_LANGUAGE;
    const pageSize = limit ?? 8;
    const pageOffset = offset ?? 0;
    if (!Number.isInteger(pageSize) || pageSize < 1 || pageSize > 20 || !Number.isInteger(pageOffset) || pageOffset < 0) {
      return fail('limit must be an integer from 1 to 20 and offset an integer from 0 to 500. Example: { "technology": "docker", "limit": 5 }.');
    }
    try {
      const snapshot = await loadSnapshot();
      const filtered = sortProjects(projectsIn(snapshot, lang)).filter(project => {
        if (featured_only && !project.featured) {
          return false;
        }
        if (category && project.category !== category) {
          return false;
        }
        if (status && project.status !== status) {
          return false;
        }
        if (!matchesTechnology(project, technology)) {
          return false;
        }
        return matchesQuery(project, query ?? '');
      });
      const projects: ProjectCard[] = filtered.slice(pageOffset, pageOffset + pageSize).map(toCard);
      const next = pageOffset + projects.length < filtered.length ? pageOffset + projects.length : null;
      const structuredContent = {
        language: lang,
        total: filtered.length,
        offset: pageOffset,
        next_offset: next,
        projects,
        fetched_at: snapshot.fetchedAt,
      };
      const note = pageOffset > 0 && projects.length === 0
        ? `\nOffset ${pageOffset} is past the end. Call again with offset 0.`
        : '';
      return ok(`${searchText(projects, filtered.length, pageOffset)}${note}`, structuredContent);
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
      'Returns one public project by its readable slug (for example strikesoft-hub or dojo-control), in the requested language.',
      'Use when the slug is already known from portfolio_search_projects or from a site URL (#/projects/<slug>).',
      'Do not use it to browse. A wrong slug returns an error with the closest public slugs (compacted names such as dojocontrol suggest dojo-control). Hidden projects are never suggested.',
      'language is optional and defaults to en. detail summary returns the card plus description and links. detail full also returns the case study, related repos and gallery. Default is summary.',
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
    const lang = language ?? DEFAULT_LANGUAGE;
    try {
      const snapshot = await loadSnapshot();
      const projects = projectsIn(snapshot, lang);
      const project = projects.find(item => item.slug === slug);
      if (!project) {
        const near = suggestProjectSlugs(slug, projects);
        const hint = near.length
          ? ` Did you mean ${near.join(', ')}? Call portfolio_get_project with that slug.`
          : ' Call portfolio_search_projects with a short query, for example { "query": "angular" }.';
        return fail(`No public project with slug "${slug}".${hint}`);
      }
      const full: ProjectDetail = toDetail(project, lang);
      const structuredContent = detail === 'full'
        ? full
        : { ...full, case_study: null, related: [], gallery: [] };
      return ok(detailText(structuredContent), structuredContent);
    } catch (error) {
      return fail(error instanceof Error ? error.message : 'Failed to load the project.');
    }
  },
);

const categoryInput = z.enum(['web-frontend', 'web-backend', 'web-fullstack', 'mobile', 'desktop', 'other']);

server.registerTool(
  'portfolio_create_draft',
  {
    title: 'Create an unpublished project draft',
    description: [
      'Inserts one portfolio project as an unpublished planned draft. The public site and portfolio_search_projects do not list it.',
      'Use when an agent should hand Hugo a project to review. Do not use it to publish, feature, or edit an existing project.',
      'Required: title (3-140 chars), description (10-4000 chars), image_url (https), technologies (1-12 labels), category. github_url and live_url are optional https URLs.',
      'The server forces status planned, featured false and published false. Those fields are not inputs. Calling it twice creates two drafts.',
      'The tool does nothing until MCP_DRAFTS_ENABLED=1 and MCP_ADMIN_EMAIL / MCP_ADMIN_PASSWORD belong to an ADMIN or MODERATOR user. A MODERATOR can only insert unpublished drafts. Do not pass passwords as arguments, and do not use the service-role key.',
      'Example: { "title": "Emblem Forge", "description": "Draft notes for a badge editor.", "image_url": "https://example.com/cover.webp", "technologies": ["Angular"], "category": "web-frontend" }.',
    ].join(' '),
    inputSchema: {
      title: z.string().trim().min(3).max(140),
      description: z.string().trim().min(10).max(4000),
      image_url: z.string().trim().describe('https cover URL.'),
      technologies: z.array(z.string().trim().min(1).max(40)).min(1).max(12),
      github_url: z.string().trim().optional(),
      live_url: z.string().trim().optional(),
      category: categoryInput,
    },
    outputSchema: {
      id: z.string(),
      slug: z.string(),
      title: z.string(),
      category: categoryInput,
      status: z.literal('planned'),
      featured: z.literal(false),
      published: z.literal(false),
      href: z.null(),
      note: z.string(),
    },
    annotations: {
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: false,
      openWorldHint: true,
    },
  },
  async (input) => {
    try {
      const draft = await createDraft(input);
      return ok(
        `${draft.title} saved as an unpublished draft (${draft.slug}). It is hidden from the public site.`,
        draft,
      );
    } catch (error) {
      return fail(error instanceof Error ? error.message : 'Draft was not created.');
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

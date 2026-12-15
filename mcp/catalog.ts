import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PROJECT_CURATION } from '../src/app/core/data/project-curation';
import { isPublicRow, toPublicProject } from '../src/app/core/data/public-catalog';
import { mapPortfolioProject } from '../src/app/core/mappers/portfolio-project.mapper';
import { mapSocialMediaLink } from '../src/app/core/mappers/social-media.mapper';
import type { Language } from '../src/app/core/models/language.model';
import type { PortfolioProject, PortfolioProjectRow } from '../src/app/core/models/portfolio-project.model';
import type { PublicProject } from '../src/app/core/models/public-project.model';
import type { SocialMediaLinkRow } from '../src/app/core/models/social-media.model';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CACHE_MS = 60_000;

/** When set to `1`, the server does not read `.env` and uses the process environment only. */
export const SKIP_DOTENV_ENV = 'PORTFOLIO_MCP_SKIP_DOTENV';

const FORWARDED_APP_KEYS = ['NG_APP_SUPABASE_URL', 'NG_APP_SUPABASE_KEY', 'NG_APP_SITE_URL'] as const;

export interface SocialLink {
  name: string;
  platform: string;
  url: string;
}

export interface PublicSnapshot {
  rows: PortfolioProject[];
  social: SocialLink[];
  socialError: string | null;
  fetchedAt: string;
}

let cache: { at: number; data: PublicSnapshot } | null = null;

export function clearSnapshotCache(): void {
  cache = null;
}
let client: SupabaseClient | null = null;

/** Copies the public Supabase settings after `.env` has filled any gaps. Never logs values. */
export function forwardedAppEnv(): Record<string, string> {
  loadProjectEnv();
  const env: Record<string, string> = {};
  for (const key of FORWARDED_APP_KEYS) {
    const value = process.env[key];
    if (value) {
      env[key] = value;
    }
  }
  return env;
}

/** Loads `.env` without overriding variables the process already has. */
export function loadProjectEnv(): void {
  if (process.env[SKIP_DOTENV_ENV] === '1') {
    return;
  }
  let text = '';
  try {
    text = readFileSync(path.join(ROOT, '.env'), 'utf8');
  } catch {
    return;
  }

  for (const line of text.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) {
      continue;
    }
    const eq = trimmed.indexOf('=');
    if (eq <= 0) {
      continue;
    }
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    if (process.env[key] === undefined) {
      process.env[key] = value;
    }
  }
}

function supabase(): SupabaseClient {
  if (client) {
    return client;
  }
  const url = process.env['NG_APP_SUPABASE_URL'] ?? '';
  const key = process.env['NG_APP_SUPABASE_KEY'] ?? '';
  if (!url || !key || /your-project|your_publishable_key/i.test(`${url}${key}`)) {
    throw new Error(
      'Supabase is not configured. Set NG_APP_SUPABASE_URL and NG_APP_SUPABASE_KEY in .env to the publishable project values, then call the tool again.',
    );
  }
  client = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  return client;
}

function supabaseMessage(error: { message?: string }): string {
  const message = error.message ?? 'Unknown Supabase error';
  return `Could not read the public portfolio from Supabase (${message}). Confirm the publishable key can select portfolio_projects, then retry.`;
}

/** Public projects and social links, cached for one minute inside this process. */
export async function loadSnapshot(): Promise<PublicSnapshot> {
  if (cache && Date.now() - cache.at < CACHE_MS) {
    return cache.data;
  }

  const db = supabase();
  const projectColumns = 'id, title, description, image_url, technologies, github_url, live_url, featured, status, category, created_at, updated_at, deleted_at';
  const withPublished = await db
    .from('portfolio_projects')
    .select(`${projectColumns}, published`)
    .is('deleted_at', null);
  const missingPublished = !!withPublished.error && /published/i.test(withPublished.error.message);
  const projectsQuery = missingPublished
    ? await db.from('portfolio_projects').select(projectColumns).is('deleted_at', null)
    : withPublished;
  const projectError = projectsQuery.error;
  const projectData = (projectsQuery.data ?? []) as PortfolioProjectRow[];

  if (projectError) {
    throw new Error(supabaseMessage(projectError));
  }

  const rows = projectData
    .map(mapPortfolioProject)
    .filter(isPublicRow);

  const socialQuery = await db
    .from('social_media_links')
    .select('id, name, platform, url, icon, display_order, show_in_hero, show_in_about, is_active, created_at, updated_at, deleted_at')
    .is('deleted_at', null)
    .eq('is_active', true)
    .order('display_order', { ascending: true });

  let social: SocialLink[] = [];
  let socialError: string | null = null;
  if (socialQuery.error) {
    socialError = supabaseMessage(socialQuery.error);
  } else {
    const seen = new Set<string>();
    social = ((socialQuery.data ?? []) as SocialMediaLinkRow[])
      .map(mapSocialMediaLink)
      .filter(link => {
        if (!link.url || seen.has(link.url)) {
          return false;
        }
        seen.add(link.url);
        return true;
      })
      .map(link => ({ name: link.name, platform: link.platform, url: link.url }));
  }

  const data: PublicSnapshot = {
    rows,
    social,
    socialError,
    fetchedAt: new Date().toISOString(),
  };
  cache = { at: Date.now(), data };
  return data;
}

export function projectsIn(snapshot: PublicSnapshot, language: Language): PublicProject[] {
  return snapshot.rows.map(row => toPublicProject(row, language, PROJECT_CURATION[row.id]));
}

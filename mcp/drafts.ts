import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { buildUnpublishedDraft, type UnpublishedDraftRow } from '../src/app/core/data/project-draft.ts';
import type { ProjectCategory } from '../src/app/core/models/portfolio-project.model';
import { publicSlug } from '../src/app/core/data/project-slug.ts';
import { clearSnapshotCache } from './catalog.ts';

export interface DraftRequest {
  title: string;
  description: string;
  image_url: string;
  technologies: string[];
  github_url?: string | null;
  live_url?: string | null;
  category: ProjectCategory;
}

export interface CreatedDraft {
  id: string;
  slug: string;
  title: string;
  category: ProjectCategory;
  status: 'planned';
  featured: false;
  published: false;
  href: null;
  note: string;
}

/** Draft writes stay off unless the operator turns them on and supplies an ADMIN or MODERATOR login. */
export function draftsEnabled(): boolean {
  const flag = (process.env['MCP_DRAFTS_ENABLED'] ?? '').trim().toLowerCase();
  const enabled = flag === '1' || flag === 'true';
  return enabled && Boolean(process.env['MCP_ADMIN_EMAIL']?.trim() && process.env['MCP_ADMIN_PASSWORD']);
}

function disabledMessage(): string {
  return 'Draft creation is off. Set MCP_DRAFTS_ENABLED=1 plus MCP_ADMIN_EMAIL and MCP_ADMIN_PASSWORD for an ADMIN or MODERATOR user in the environment or .env. Do not use the service-role key. The public NG_APP_SUPABASE_KEY cannot insert rows.';
}

async function adminClient(): Promise<SupabaseClient> {
  const url = process.env['NG_APP_SUPABASE_URL'] ?? '';
  const key = process.env['NG_APP_SUPABASE_KEY'] ?? '';
  if (!url || !key) {
    throw new Error(disabledMessage());
  }
  const client = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  const column = await client.from('portfolio_projects').select('published').limit(1);
  if (column.error && /published/i.test(column.error.message)) {
    throw new Error(
      'portfolio_projects.published is not on the database yet. Apply supabase/migrations/20261215170000_portfolio_projects_published.sql before creating drafts. This tool will not insert a public row.',
    );
  }
  const email = process.env['MCP_ADMIN_EMAIL']?.trim() ?? '';
  const password = process.env['MCP_ADMIN_PASSWORD'] ?? '';
  const { data, error } = await client.auth.signInWithPassword({ email, password });
  if (error || !data.user) {
    throw new Error(`Admin sign-in failed (${error?.message ?? 'no user'}). Check MCP_ADMIN_EMAIL and MCP_ADMIN_PASSWORD. Drafts were not created.`);
  }
  const { data: allowed, error: roleError } = await client.rpc('can_create_drafts');
  if (roleError || allowed !== true) {
    await client.auth.signOut();
    const detail = roleError?.message ? ` (${roleError.message})` : '';
    throw new Error(
      `The signed-in account cannot create drafts${detail}. It must be ADMIN or MODERATOR, and can_create_drafts() must exist. Drafts were not created.`,
    );
  }
  return client;
}

/** Inserts one unpublished planned project. Never sets featured or published from the caller. */
export async function createDraft(input: DraftRequest): Promise<CreatedDraft> {
  if (!draftsEnabled()) {
    throw new Error(disabledMessage());
  }
  const row: UnpublishedDraftRow = buildUnpublishedDraft({
    title: input.title,
    description: input.description,
    imageUrl: input.image_url,
    technologies: input.technologies,
    githubUrl: input.github_url,
    liveUrl: input.live_url,
    category: input.category,
  });
  const client = await adminClient();
  try {
    const { data, error } = await client
      .from('portfolio_projects')
      .insert(row)
      .select('id, title, status, featured, published, category')
      .single();
    if (error || !data) {
      throw new Error(
        `Draft insert failed (${error?.message ?? 'no row'}). Confirm the published column exists and the account is ADMIN or MODERATOR.`,
      );
    }
    if (data.published !== false || data.featured !== false || data.status !== 'planned') {
      await client.from('portfolio_projects').update({ deleted_at: new Date().toISOString() }).eq('id', data.id);
      throw new Error('The database stored a public row. It was soft-deleted. Drafts must stay unpublished.');
    }
    clearSnapshotCache();
    return {
      id: data.id,
      slug: publicSlug({ id: data.id, title: data.title }),
      title: data.title,
      category: data.category,
      status: 'planned',
      featured: false,
      published: false,
      href: null,
      note: 'Hidden draft. It is not on the public site or in portfolio_search_projects. Publish it from the admin project creator when it is ready.',
    };
  } finally {
    await client.auth.signOut();
  }
}

/** Test helper. Removes a draft created by mcp:check. Not an MCP tool. */
export async function retireSmokeDraft(id: string): Promise<void> {
  if (!draftsEnabled()) {
    throw new Error(disabledMessage());
  }
  const client = await adminClient();
  try {
    const { error } = await client
      .from('portfolio_projects')
      .update({ deleted_at: new Date().toISOString(), published: false })
      .eq('id', id)
      .eq('published', false);
    if (error) {
      throw new Error(`Could not retire smoke draft ${id} (${error.message}).`);
    }
  } finally {
    await client.auth.signOut();
  }
}

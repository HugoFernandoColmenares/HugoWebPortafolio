-- MCP drafts insert published = false. Existing rows stay public.
alter table public.portfolio_projects
  add column if not exists published boolean not null default true;

comment on column public.portfolio_projects.published is
  'Anon and the public site only read rows with published = true. MCP drafts set false.';

drop policy if exists "Anyone can read active portfolio projects" on public.portfolio_projects;
drop policy if exists "Anyone can read published portfolio projects" on public.portfolio_projects;

create policy "Anyone can read published portfolio projects"
  on public.portfolio_projects
  for select
  to anon, authenticated
  using (deleted_at is null and published = true);

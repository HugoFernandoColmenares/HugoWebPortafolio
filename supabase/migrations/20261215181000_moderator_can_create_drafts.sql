-- Moderators may insert unpublished drafts. Admins keep the existing insert and update policies.

create or replace function public.can_create_drafts()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.users u
    join public.roles r on r.id = u.role_id
    where u.auth_user_id = auth.uid()
      and u.deleted_at is null
      and r.deleted_at is null
      and r.name in ('ADMIN', 'MODERATOR')
  );
$$;

revoke all on function public.can_create_drafts() from public;
grant execute on function public.can_create_drafts() to authenticated;

drop policy if exists "Moderators can insert unpublished drafts" on public.portfolio_projects;
create policy "Moderators can insert unpublished drafts"
  on public.portfolio_projects
  for insert
  to authenticated
  with check (
    published = false
    and public.can_create_drafts()
  );

-- insert().select() needs a select policy. Public read still requires published = true.
drop policy if exists "Draft creators can read unpublished projects" on public.portfolio_projects;
create policy "Draft creators can read unpublished projects"
  on public.portfolio_projects
  for select
  to authenticated
  using (
    published = false
    and deleted_at is null
    and public.can_create_drafts()
  );

-- A moderator can retire a draft. The new row must stay unpublished, so they cannot publish it.
drop policy if exists "Moderators can update unpublished drafts" on public.portfolio_projects;
create policy "Moderators can update unpublished drafts"
  on public.portfolio_projects
  for update
  to authenticated
  using (
    published = false
    and public.can_create_drafts()
  )
  with check (
    published = false
    and public.can_create_drafts()
  );

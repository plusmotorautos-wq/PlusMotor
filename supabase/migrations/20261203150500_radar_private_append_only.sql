create table public.radar_members (
 user_id uuid primary key references auth.users(id) on delete restrict,
 created_at timestamptz not null default now()
);
alter table public.radar_members enable row level security;
revoke all on public.radar_members from public, anon, authenticated;
grant select on public.radar_members to authenticated;
create policy radar_members_read_self on public.radar_members for select to authenticated using (user_id = (select auth.uid()));
create table public.radar_report_revisions (
 user_id uuid not null default auth.uid() references public.radar_members(user_id) on delete restrict,
 vehicle_id uuid not null,
 revision integer not null check (revision > 0),
 report jsonb not null check (jsonb_typeof(report) = 'object' and report ?& array['version','titulo','campos','publicaciones','cobertura'] and octet_length(report::text) <= 500000),
 created_at timestamptz not null default now(),
 primary key (user_id, vehicle_id, revision)
);
alter table public.radar_report_revisions enable row level security;
revoke all on public.radar_report_revisions from public, anon, authenticated;
grant select, insert on public.radar_report_revisions to authenticated;
create policy radar_revision_read on public.radar_report_revisions for select to authenticated using (
 user_id = (select auth.uid()) and exists (select 1 from public.radar_members m where m.user_id = (select auth.uid()))
);
create policy radar_revision_append on public.radar_report_revisions for insert to authenticated with check (
 user_id = (select auth.uid()) and exists (select 1 from public.radar_members m where m.user_id = (select auth.uid()))
);
comment on table public.radar_report_revisions is 'Append-only Radar snapshots. No client update or delete. Revision collision must be handled by client; no unverified data is automatically promoted.';
comment on table public.radar_members is 'Explicit administrative membership; no client enrollment.';

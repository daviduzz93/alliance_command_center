-- Allow all authenticated members of the same alliance (R1-R5) to read confirmed DS lineups
-- in History while keeping INSERT/UPDATE restricted to R4/R5 (owner/manager) with no overlapping
-- permissive SELECT policies.
begin;
drop policy if exists acc_ds_confirmed_lineups_officer on public.acc_ds_confirmed_lineups;
drop policy if exists acc_ds_confirmed_lineups_member_read on public.acc_ds_confirmed_lineups;
drop policy if exists acc_ds_confirmed_lineups_officer_insert on public.acc_ds_confirmed_lineups;
drop policy if exists acc_ds_confirmed_lineups_officer_update on public.acc_ds_confirmed_lineups;

create policy acc_ds_confirmed_lineups_member_read on public.acc_ds_confirmed_lineups
for select to authenticated
using (exists (
  select 1 from public.alliance_memberships m
  where m.alliance_id = acc_ds_confirmed_lineups.alliance_id
    and m.user_id = (select auth.uid())
));

create policy acc_ds_confirmed_lineups_officer_insert on public.acc_ds_confirmed_lineups
for insert to authenticated
with check (exists (
  select 1 from public.alliance_memberships m
  where m.alliance_id = acc_ds_confirmed_lineups.alliance_id
    and m.user_id = (select auth.uid())
    and m.rank in ('R4', 'R5')
    and m.role in ('owner', 'manager')
));

create policy acc_ds_confirmed_lineups_officer_update on public.acc_ds_confirmed_lineups
for update to authenticated
using (exists (
  select 1 from public.alliance_memberships m
  where m.alliance_id = acc_ds_confirmed_lineups.alliance_id
    and m.user_id = (select auth.uid())
    and m.rank in ('R4', 'R5')
    and m.role in ('owner', 'manager')
))
with check (exists (
  select 1 from public.alliance_memberships m
  where m.alliance_id = acc_ds_confirmed_lineups.alliance_id
    and m.user_id = (select auth.uid())
    and m.rank in ('R4', 'R5')
    and m.role in ('owner', 'manager')
));

notify pgrst, 'reload schema';
commit;

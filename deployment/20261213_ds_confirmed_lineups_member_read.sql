-- Additive RLS policy: allow all authenticated members of the same alliance (R1-R5)
-- to read confirmed DS lineups in History, while keeping writes restricted to R4/R5.
begin;
drop policy if exists acc_ds_confirmed_lineups_member_read on public.acc_ds_confirmed_lineups;
create policy acc_ds_confirmed_lineups_member_read on public.acc_ds_confirmed_lineups
for select to authenticated
using (exists (
  select 1 from public.alliance_memberships m
  where m.alliance_id = acc_ds_confirmed_lineups.alliance_id
    and m.user_id = (select auth.uid())
));
notify pgrst, 'reload schema';
commit;

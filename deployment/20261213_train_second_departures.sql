-- Additive: old builds and original assignments keep their one-row-per-day contract.
create table public.acc_train_second_assignments (
  like public.acc_train_assignments including defaults including constraints including indexes,
  foreign key (alliance_id) references public.alliances(id) on delete cascade,
  foreign key (player_id) references public.alliance_members(id)
);
alter table public.acc_train_second_assignments enable row level security;
revoke all on public.acc_train_second_assignments from public, anon, authenticated;
grant select,insert,update,delete on public.acc_train_second_assignments to authenticated;
grant select,insert,update,delete on public.acc_train_second_assignments to service_role;
create policy acc_train_second_read on public.acc_train_second_assignments
for select to authenticated using (exists (
  select 1 from public.alliance_memberships m
  where m.alliance_id=acc_train_second_assignments.alliance_id and m.user_id=(select auth.uid())
));
create policy acc_train_second_officers on public.acc_train_second_assignments
for all to authenticated
using (exists (
  select 1 from public.alliance_memberships m
  where m.alliance_id=acc_train_second_assignments.alliance_id and m.user_id=(select auth.uid())
    and m.rank::text in ('R4','R5')
))
with check (
  updated_by=(select auth.uid()) and
  exists (
    select 1 from public.alliance_memberships m
    where m.alliance_id=acc_train_second_assignments.alliance_id and m.user_id=(select auth.uid())
      and m.rank::text in ('R4','R5')
  ) and (player_id is null or exists (
    select 1 from public.alliance_members p
    where p.alliance_id=acc_train_second_assignments.alliance_id and p.id=acc_train_second_assignments.player_id
  ))
);

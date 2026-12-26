-- Per-alliance opt-in. No existing lineups or registrations are rewritten.
create table public.acc_ds_rotation_rules (
 alliance_id uuid primary key references public.alliances(id) on delete cascade,
 exclude_r1 boolean not null default false
);
alter table public.acc_ds_rotation_rules enable row level security;
revoke all on public.acc_ds_rotation_rules from anon, authenticated;
grant select,insert,update on public.acc_ds_rotation_rules to authenticated;
create policy acc_ds_rotation_rules_officers on public.acc_ds_rotation_rules for all to authenticated
using (exists(select 1 from public.alliance_memberships m where m.alliance_id=acc_ds_rotation_rules.alliance_id and m.user_id=(select auth.uid()) and ((m.rank='R4' and m.role='manager') or (m.rank='R5' and m.role='owner'))))
with check (exists(select 1 from public.alliance_memberships m where m.alliance_id=acc_ds_rotation_rules.alliance_id and m.user_id=(select auth.uid()) and ((m.rank='R4' and m.role='manager') or (m.rank='R5' and m.role='owner'))));

create table public.acc_ds_disciplinary_exclusions (
 alliance_id uuid not null references public.alliances(id) on delete cascade,
 event_friday date not null,
 player_id uuid not null references public.alliance_members(id) on delete cascade,
 primary key(alliance_id,event_friday,player_id)
);
alter table public.acc_ds_disciplinary_exclusions enable row level security;
revoke all on public.acc_ds_disciplinary_exclusions from anon,authenticated;
grant select on public.acc_ds_disciplinary_exclusions to authenticated;
create policy acc_ds_disciplinary_exclusions_officers on public.acc_ds_disciplinary_exclusions for select to authenticated
using (exists(select 1 from public.alliance_memberships m where m.alliance_id=acc_ds_disciplinary_exclusions.alliance_id and m.user_id=(select auth.uid()) and ((m.rank='R4' and m.role='manager') or (m.rank='R5' and m.role='owner'))));

-- Runs after the existing BEFORE validators; preserves confirmed data until
-- an officer explicitly confirms a new lineup. Discipline is a weekly snapshot.
create function public.acc_ds_apply_r1_rotation_rule() returns trigger
language plpgsql security definer set search_path='' as $$
begin
 if not exists(select 1 from public.acc_ds_rotation_rules r where r.alliance_id=new.alliance_id and r.exclude_r1) then return new; end if;
 if auth.uid() is null or not exists(select 1 from public.alliance_memberships m where m.alliance_id=new.alliance_id and m.user_id=(select auth.uid()) and ((m.rank='R4' and m.role='manager') or (m.rank='R5' and m.role='owner'))) then
  raise exception 'R4/R5 required' using errcode='42501';
 end if;
 if exists(select 1 from public.alliance_members m where m.alliance_id=new.alliance_id and m.archived_at is null and m.rank='R1'
  and ((new.lineup->'starters') || (new.lineup->'reserves')) ? m.id::text) then
  raise exception 'R1 players are excluded from DS by this alliance' using errcode='PDS04';
 end if;
 insert into public.acc_ds_disciplinary_exclusions(alliance_id,event_friday,player_id)
 select r.alliance_id,r.event_friday,r.player_id
 from public.acc_ds_registrations r join public.alliance_members m on m.id=r.player_id and m.alliance_id=r.alliance_id
 where r.alliance_id=new.alliance_id and r.event_friday=new.event_friday and r.availability::text in (new.team,'both') and m.rank='R1' and m.archived_at is null
 on conflict do nothing;
 return new;
end $$;
revoke all on function public.acc_ds_apply_r1_rotation_rule() from public,anon,authenticated;
create trigger acc_ds_z_r1_rotation_rule before insert or update on public.acc_ds_confirmed_lineups
for each row execute function public.acc_ds_apply_r1_rotation_rule();

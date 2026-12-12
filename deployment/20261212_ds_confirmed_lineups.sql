begin;
create table if not exists public.acc_ds_confirmed_lineups (
 alliance_id uuid not null references public.alliances(id) on delete cascade,
 event_friday date not null check (extract(dow from event_friday)=5),
 team text not null check (team in ('a','b')),
 lineup jsonb not null,
 updated_at timestamptz not null default now(),
 primary key (alliance_id,event_friday,team)
);
alter table public.acc_ds_confirmed_lineups enable row level security;
revoke all on public.acc_ds_confirmed_lineups from public, anon, authenticated;
grant select,insert,update on public.acc_ds_confirmed_lineups to authenticated;
create policy acc_ds_confirmed_lineups_officer on public.acc_ds_confirmed_lineups for all to authenticated
using (exists(select 1 from public.alliance_memberships m where m.alliance_id=acc_ds_confirmed_lineups.alliance_id and m.user_id=(select auth.uid()) and m.rank in ('R4','R5') and m.role in ('owner','manager')))
with check (exists(select 1 from public.alliance_memberships m where m.alliance_id=acc_ds_confirmed_lineups.alliance_id and m.user_id=(select auth.uid()) and m.rank in ('R4','R5') and m.role in ('owner','manager')));
create function public.acc_ds_validate_confirmed_lineup() returns trigger
language plpgsql security invoker set search_path='' as $$
declare selected_ids text[]; selected_count int;
begin
 if tg_op='UPDATE' and (new.alliance_id,new.event_friday,new.team) is distinct from (old.alliance_id,old.event_friday,old.team) then
  raise exception 'Cannot change the week or team of a confirmed lineup' using errcode='22023';
 end if;
 if jsonb_typeof(new.lineup->'starters') is distinct from 'array' or jsonb_typeof(new.lineup->'reserves') is distinct from 'array' then
  raise exception 'Invalid starters or reserves' using errcode='22023';
 end if;
 if jsonb_array_length(new.lineup->'starters') not between 1 and 20 or jsonb_array_length(new.lineup->'reserves')>10 then
  raise exception 'Invalid lineup size' using errcode='22023';
 end if;
 select array_agg(x),count(distinct x) into selected_ids,selected_count
 from jsonb_array_elements_text((new.lineup->'starters')||(new.lineup->'reserves')) x;
 if selected_count<>cardinality(selected_ids) or exists (
  select 1 from unnest(selected_ids) x where not exists(
   select 1 from public.alliance_members m where m.id::text=x and m.alliance_id=new.alliance_id and m.archived_at is null)
 ) then raise exception 'Lineup includes duplicate or inactive players' using errcode='22023'; end if;
 -- Serialize writes per week so two officers cannot confirm conflicting teams.
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(new.alliance_id::text||'|'||new.event_friday::text,0));
 if exists(select 1 from public.acc_ds_confirmed_lineups other
  cross join lateral jsonb_array_elements_text((other.lineup->'starters')||(other.lineup->'reserves')) p
  where other.alliance_id=new.alliance_id and other.event_friday=new.event_friday and other.team<>new.team and p=any(selected_ids))
 then raise exception 'Player already confirmed for the other team' using errcode='22023'; end if;
 new.lineup:=jsonb_build_object('starters',new.lineup->'starters','reserves',new.lineup->'reserves');
 new.updated_at:=now();
 return new;
end $$;
revoke all on function public.acc_ds_validate_confirmed_lineup() from public, anon, authenticated;
create trigger acc_ds_validate_confirmed_lineup before insert or update on public.acc_ds_confirmed_lineups
for each row execute function public.acc_ds_validate_confirmed_lineup();
notify pgrst,'reload schema';
commit;

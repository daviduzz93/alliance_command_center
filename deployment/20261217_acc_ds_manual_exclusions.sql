create table public.acc_ds_manual_exclusions (
 alliance_id uuid not null references public.alliances(id) on delete cascade,
 event_friday date not null check (extract(isodow from event_friday)=5),
 player_id uuid not null references public.alliance_members(id) on delete cascade,
 team text not null check(team in ('a','b')),
 recorded_by uuid default auth.uid() references auth.users(id) on delete set null,
 recorded_at timestamptz not null default now(),
 primary key(alliance_id,event_friday,player_id)
);
alter table public.acc_ds_manual_exclusions enable row level security;
revoke all on public.acc_ds_manual_exclusions from public,anon,authenticated;
grant select on public.acc_ds_manual_exclusions to authenticated;
grant insert (alliance_id,event_friday,player_id,team) on public.acc_ds_manual_exclusions to authenticated;
create policy ds_manual_exclusions_officer_read on public.acc_ds_manual_exclusions for select to authenticated
using (exists(select 1 from public.alliance_memberships m where m.alliance_id=acc_ds_manual_exclusions.alliance_id and m.user_id=(select auth.uid()) and m.rank::text in ('R4','R5')));
create policy ds_manual_exclusions_officer_insert on public.acc_ds_manual_exclusions for insert to authenticated
with check (
 recorded_by=(select auth.uid())
 and event_friday<=(date_trunc('week',timezone('UTC',now())-interval '2 hours')::date+4)
 and exists(select 1 from public.alliance_memberships m where m.alliance_id=acc_ds_manual_exclusions.alliance_id and m.user_id=(select auth.uid()) and m.rank::text in ('R4','R5'))
 and exists(select 1 from public.alliance_members p where p.alliance_id=acc_ds_manual_exclusions.alliance_id and p.id=acc_ds_manual_exclusions.player_id)
 and not exists (
   select 1 from public.acc_ds_confirmed_lineups c
   cross join lateral jsonb_array_elements(coalesce(c.lineup->'starters','[]'::jsonb)||coalesce(c.lineup->'reserves','[]'::jsonb)) entry
   where c.alliance_id=acc_ds_manual_exclusions.alliance_id and c.event_friday=acc_ds_manual_exclusions.event_friday
   and coalesce(entry->>'id',entry->>'player_id',entry->>'playerId',entry#>>'{}')=acc_ds_manual_exclusions.player_id::text
 )
);

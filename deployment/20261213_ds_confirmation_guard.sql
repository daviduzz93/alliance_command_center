alter table public.acc_ds_confirmed_lineups
  add column revision integer not null default 1 check (revision > 0);

-- Serialize availability writes and lineup confirmation for the same alliance/week.
-- If an administrative edit moves a row, lock both weeks in deterministic order.
create function public.acc_ds_lock_signup_week() returns trigger
language plpgsql security invoker set search_path='' as $$
declare previous_key bigint; next_key bigint;
begin
  if tg_op <> 'INSERT' then
    previous_key:=pg_catalog.hashtextextended(old.alliance_id::text||'|'||old.event_friday::text,0);
  end if;
  if tg_op <> 'DELETE' then
    next_key:=pg_catalog.hashtextextended(new.alliance_id::text||'|'||new.event_friday::text,0);
  end if;
  perform pg_catalog.pg_advisory_xact_lock(least(previous_key,next_key));
  if previous_key is not null and next_key is not null and previous_key<>next_key then
    perform pg_catalog.pg_advisory_xact_lock(greatest(previous_key,next_key));
  end if;
  if tg_op='DELETE' then return old; end if;
  return new;
end $$;
revoke all on function public.acc_ds_lock_signup_week() from public, anon, authenticated;
create trigger acc_ds_lock_signup_week
  before insert or delete or update of alliance_id,event_friday,player_id,availability
  on public.acc_ds_registrations for each row execute function public.acc_ds_lock_signup_week();

create function public.acc_ds_check_confirmation() returns trigger
language plpgsql security invoker set search_path='' as $$
declare actual jsonb;
begin
  -- The existing validator runs after this trigger and normalizes lineup to the
  -- two saved arrays. The availability snapshot is never stored in history.
  if jsonb_typeof(new.lineup->'signup_snapshot') is distinct from 'object' then
    raise exception 'Reload ACC before confirming a DS lineup' using errcode='PDS03';
  end if;
  if (tg_op='INSERT' and new.revision is distinct from 1)
    or (tg_op='UPDATE' and new.revision is distinct from old.revision+1) then
    raise exception 'DS lineup revision conflict' using errcode='PDS01';
  end if;
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(new.alliance_id::text||'|'||new.event_friday::text,0));
  select coalesce(jsonb_object_agg(player_id::text,availability),'{}'::jsonb) into actual
    from public.acc_ds_registrations
    where alliance_id=new.alliance_id and event_friday=new.event_friday and availability in ('a','b','both');
  if actual is distinct from new.lineup->'signup_snapshot' then
    raise exception 'DS registrations changed before confirmation' using errcode='PDS02';
  end if;
  return new;
end $$;
revoke all on function public.acc_ds_check_confirmation() from public, anon, authenticated;
create trigger acc_ds_check_confirmation before insert or update
  on public.acc_ds_confirmed_lineups for each row execute function public.acc_ds_check_confirmation();
notify pgrst,'reload schema';

-- Security & RLS hardening applied on Supabase acc-test (2026-12-13):
-- 1. Harden public.acc_sync_vision_roster_v2 with explicit auth.uid() + R4/R5 alliance_memberships guard
--    before any roster/alias lookup, and revoke EXECUTE from PUBLIC and anon.
-- 2. Split overlapping FOR ALL write policies into INSERT/UPDATE/DELETE on acc_leaderboard_scores,
--    acc_train_assignments, acc_train_rule_sets, and acc_train_second_assignments to eliminate
--    multiple permissive SELECT policy evaluations.
begin;

-- 1. Harden acc_sync_vision_roster_v2
CREATE OR REPLACE FUNCTION public.acc_sync_vision_roster_v2(
  p_alliance_id uuid,
  p_updates jsonb DEFAULT '[]'::jsonb,
  p_additions jsonb DEFAULT '[]'::jsonb,
  p_archives jsonb DEFAULT '[]'::jsonb,
  p_complete boolean DEFAULT false,
  p_expected_total integer DEFAULT NULL::integer
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
DECLARE
 r jsonb; e jsonb; target_id uuid; old_name text; new_name text;
 v_actor uuid := (SELECT auth.uid());
BEGIN
 IF v_actor IS NULL THEN
   RAISE EXCEPTION 'Authentication required' USING ERRCODE = '42501';
 END IF;
 IF p_alliance_id IS NULL OR NOT EXISTS (
   SELECT 1 FROM public.alliance_memberships m
   WHERE m.alliance_id = p_alliance_id
     AND m.user_id = v_actor
     AND m.rank IN ('R4'::public.member_rank, 'R5'::public.member_rank)
     AND m.role IN ('owner'::public.alliance_role, 'manager'::public.alliance_role)
 ) THEN
   RAISE EXCEPTION 'Only R4/R5 officers can synchronize roster' USING ERRCODE = '42501';
 END IF;
 -- v1 handles alliance locking, member validation, growth and history.
 -- v2 is one transaction: a rejected rename rolls back the growth import too.
 FOR e IN SELECT value FROM jsonb_array_elements(p_updates) LOOP
   IF e ? 'game_name' THEN
     IF (e->>'id') IS NULL THEN RAISE EXCEPTION 'ACC_VISION_MISSING_ID'; END IF;
     target_id:=(e->>'id')::uuid;
     new_name:=btrim(e->>'game_name');
     IF new_name IS NULL OR char_length(new_name) NOT BETWEEN 1 AND 64
        OR new_name ~ '[[:cntrl:]]' THEN RAISE EXCEPTION 'ACC_VISION_INVALID_NAME'; END IF;
     SELECT game_name INTO old_name FROM public.alliance_members
       WHERE alliance_id=p_alliance_id AND id=target_id AND archived_at IS NULL;
     IF NOT FOUND THEN RAISE EXCEPTION 'ACC_VISION_UNKNOWN_PLAYER'; END IF;
     IF EXISTS (SELECT 1 FROM public.alliance_members x WHERE x.alliance_id=p_alliance_id
       AND x.id<>target_id AND lower(x.game_name)=lower(new_name))
     THEN RAISE EXCEPTION 'ACC_VISION_NAME_IN_USE'; END IF;
     IF EXISTS (SELECT 1 FROM public.acc_roster_aliases x WHERE x.alliance_id=p_alliance_id
       AND x.roster_id<>target_id AND lower(btrim(x.alias))=lower(new_name))
     THEN RAISE EXCEPTION 'ACC_VISION_ALIAS_IN_USE'; END IF;
   END IF;
 END LOOP;
 r:=public.acc_sync_vision_roster_v1(p_alliance_id,p_updates,p_additions,p_archives,p_complete,p_expected_total);
 FOR e IN SELECT value FROM jsonb_array_elements(p_updates) LOOP
   IF e ? 'game_name' THEN
     target_id:=(e->>'id')::uuid;
     new_name:=btrim(e->>'game_name');
     SELECT game_name INTO old_name FROM public.alliance_members WHERE id=target_id AND alliance_id=p_alliance_id FOR UPDATE;
     IF old_name IS DISTINCT FROM new_name THEN
       DELETE FROM public.acc_roster_aliases WHERE alliance_id=p_alliance_id AND roster_id=target_id AND lower(btrim(alias))=lower(new_name);
       UPDATE public.alliance_members SET game_name=new_name WHERE id=target_id AND alliance_id=p_alliance_id;
       INSERT INTO public.acc_roster_aliases(alliance_id,roster_id,alias,created_by)
         VALUES(p_alliance_id,target_id,old_name,v_actor) ON CONFLICT DO NOTHING;
     END IF;
   END IF;
 END LOOP;
 RETURN r;
END $function$;

REVOKE ALL ON FUNCTION public.acc_sync_vision_roster_v2(uuid, jsonb, jsonb, jsonb, boolean, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.acc_sync_vision_roster_v2(uuid, jsonb, jsonb, jsonb, boolean, integer) TO authenticated;

-- 2. Split overlapping FOR ALL write policies into INSERT/UPDATE/DELETE so SELECT has a single permissive policy.

-- acc_leaderboard_scores
DROP POLICY IF EXISTS acc_scores_write ON public.acc_leaderboard_scores;
DROP POLICY IF EXISTS acc_scores_officer_insert ON public.acc_leaderboard_scores;
DROP POLICY IF EXISTS acc_scores_officer_update ON public.acc_leaderboard_scores;
DROP POLICY IF EXISTS acc_scores_officer_delete ON public.acc_leaderboard_scores;

CREATE POLICY acc_scores_officer_insert ON public.acc_leaderboard_scores
FOR INSERT TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.alliance_memberships m
    WHERE m.alliance_id = acc_leaderboard_scores.alliance_id
      AND m.user_id = (SELECT auth.uid())
      AND m.rank::text IN ('R4', 'R5')
  )
  AND EXISTS (
    SELECT 1 FROM public.alliance_members p
    WHERE p.id = acc_leaderboard_scores.player_id
      AND p.alliance_id = acc_leaderboard_scores.alliance_id
  )
);

CREATE POLICY acc_scores_officer_update ON public.acc_leaderboard_scores
FOR UPDATE TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.alliance_memberships m
    WHERE m.alliance_id = acc_leaderboard_scores.alliance_id
      AND m.user_id = (SELECT auth.uid())
      AND m.rank::text IN ('R4', 'R5')
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.alliance_memberships m
    WHERE m.alliance_id = acc_leaderboard_scores.alliance_id
      AND m.user_id = (SELECT auth.uid())
      AND m.rank::text IN ('R4', 'R5')
  )
  AND EXISTS (
    SELECT 1 FROM public.alliance_members p
    WHERE p.id = acc_leaderboard_scores.player_id
      AND p.alliance_id = acc_leaderboard_scores.alliance_id
  )
);

CREATE POLICY acc_scores_officer_delete ON public.acc_leaderboard_scores
FOR DELETE TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.alliance_memberships m
    WHERE m.alliance_id = acc_leaderboard_scores.alliance_id
      AND m.user_id = (SELECT auth.uid())
      AND m.rank::text IN ('R4', 'R5')
  )
);

-- acc_train_assignments
DROP POLICY IF EXISTS acc_trains_write ON public.acc_train_assignments;
DROP POLICY IF EXISTS acc_trains_officer_insert ON public.acc_train_assignments;
DROP POLICY IF EXISTS acc_trains_officer_update ON public.acc_train_assignments;
DROP POLICY IF EXISTS acc_trains_officer_delete ON public.acc_train_assignments;

CREATE POLICY acc_trains_officer_insert ON public.acc_train_assignments
FOR INSERT TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.alliance_memberships m
    WHERE m.alliance_id = acc_train_assignments.alliance_id
      AND m.user_id = (SELECT auth.uid())
      AND m.rank::text IN ('R4', 'R5')
  )
  AND (
    player_id IS NULL OR EXISTS (
      SELECT 1 FROM public.alliance_members p
      WHERE p.id = acc_train_assignments.player_id
        AND p.alliance_id = acc_train_assignments.alliance_id
    )
  )
);

CREATE POLICY acc_trains_officer_update ON public.acc_train_assignments
FOR UPDATE TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.alliance_memberships m
    WHERE m.alliance_id = acc_train_assignments.alliance_id
      AND m.user_id = (SELECT auth.uid())
      AND m.rank::text IN ('R4', 'R5')
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.alliance_memberships m
    WHERE m.alliance_id = acc_train_assignments.alliance_id
      AND m.user_id = (SELECT auth.uid())
      AND m.rank::text IN ('R4', 'R5')
  )
  AND (
    player_id IS NULL OR EXISTS (
      SELECT 1 FROM public.alliance_members p
      WHERE p.id = acc_train_assignments.player_id
        AND p.alliance_id = acc_train_assignments.alliance_id
    )
  )
);

CREATE POLICY acc_trains_officer_delete ON public.acc_train_assignments
FOR DELETE TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.alliance_memberships m
    WHERE m.alliance_id = acc_train_assignments.alliance_id
      AND m.user_id = (SELECT auth.uid())
      AND m.rank::text IN ('R4', 'R5')
  )
);

-- acc_train_rule_sets
DROP POLICY IF EXISTS acc_rules_write ON public.acc_train_rule_sets;
DROP POLICY IF EXISTS acc_rules_officer_insert ON public.acc_train_rule_sets;
DROP POLICY IF EXISTS acc_rules_officer_update ON public.acc_train_rule_sets;
DROP POLICY IF EXISTS acc_rules_officer_delete ON public.acc_train_rule_sets;

CREATE POLICY acc_rules_officer_insert ON public.acc_train_rule_sets
FOR INSERT TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.alliance_memberships m
    WHERE m.alliance_id = acc_train_rule_sets.alliance_id
      AND m.user_id = (SELECT auth.uid())
      AND m.rank::text IN ('R4', 'R5')
  )
);

CREATE POLICY acc_rules_officer_update ON public.acc_train_rule_sets
FOR UPDATE TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.alliance_memberships m
    WHERE m.alliance_id = acc_train_rule_sets.alliance_id
      AND m.user_id = (SELECT auth.uid())
      AND m.rank::text IN ('R4', 'R5')
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.alliance_memberships m
    WHERE m.alliance_id = acc_train_rule_sets.alliance_id
      AND m.user_id = (SELECT auth.uid())
      AND m.rank::text IN ('R4', 'R5')
  )
);

CREATE POLICY acc_rules_officer_delete ON public.acc_train_rule_sets
FOR DELETE TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.alliance_memberships m
    WHERE m.alliance_id = acc_train_rule_sets.alliance_id
      AND m.user_id = (SELECT auth.uid())
      AND m.rank::text IN ('R4', 'R5')
  )
);

-- acc_train_second_assignments
DROP POLICY IF EXISTS acc_train_second_officers ON public.acc_train_second_assignments;
DROP POLICY IF EXISTS acc_train_second_officer_insert ON public.acc_train_second_assignments;
DROP POLICY IF EXISTS acc_train_second_officer_update ON public.acc_train_second_assignments;
DROP POLICY IF EXISTS acc_train_second_officer_delete ON public.acc_train_second_assignments;

CREATE POLICY acc_train_second_officer_insert ON public.acc_train_second_assignments
FOR INSERT TO authenticated
WITH CHECK (
  updated_by = (SELECT auth.uid())
  AND EXISTS (
    SELECT 1 FROM public.alliance_memberships m
    WHERE m.alliance_id = acc_train_second_assignments.alliance_id
      AND m.user_id = (SELECT auth.uid())
      AND m.rank::text IN ('R4', 'R5')
  )
  AND (
    player_id IS NULL OR EXISTS (
      SELECT 1 FROM public.alliance_members p
      WHERE p.alliance_id = acc_train_second_assignments.alliance_id
        AND p.id = acc_train_second_assignments.player_id
    )
  )
);

CREATE POLICY acc_train_second_officer_update ON public.acc_train_second_assignments
FOR UPDATE TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.alliance_memberships m
    WHERE m.alliance_id = acc_train_second_assignments.alliance_id
      AND m.user_id = (SELECT auth.uid())
      AND m.rank::text IN ('R4', 'R5')
  )
)
WITH CHECK (
  updated_by = (SELECT auth.uid())
  AND EXISTS (
    SELECT 1 FROM public.alliance_memberships m
    WHERE m.alliance_id = acc_train_second_assignments.alliance_id
      AND m.user_id = (SELECT auth.uid())
      AND m.rank::text IN ('R4', 'R5')
  )
  AND (
    player_id IS NULL OR EXISTS (
      SELECT 1 FROM public.alliance_members p
      WHERE p.alliance_id = acc_train_second_assignments.alliance_id
        AND p.id = acc_train_second_assignments.player_id
    )
  )
);

CREATE POLICY acc_train_second_officer_delete ON public.acc_train_second_assignments
FOR DELETE TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.alliance_memberships m
    WHERE m.alliance_id = acc_train_second_assignments.alliance_id
      AND m.user_id = (SELECT auth.uid())
      AND m.rank::text IN ('R4', 'R5')
  )
);

NOTIFY pgrst, 'reload schema';
commit;

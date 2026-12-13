-- ACC v6.83 TEST. Run only on acc-test after review.
-- All candidate lookups require a valid active invitation and authentication.
CREATE OR REPLACE FUNCTION public.acc_preview_join_identity(p_invite_code text, p_game_player_name text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO '' AS $fn$
DECLARE v_alliance uuid; v_name text; v_norm text; v_matches jsonb;
BEGIN
 IF (SELECT auth.uid()) IS NULL THEN RAISE EXCEPTION 'Authentication required' USING ERRCODE='42501'; END IF;
 v_name:=public.acc_validate_game_player_name(p_game_player_name);
 SELECT i.alliance_id INTO v_alliance FROM public.alliance_invites i WHERE i.invite_code=upper(btrim(p_invite_code)) AND i.is_active LIMIT 1;
 IF v_alliance IS NULL THEN RETURN jsonb_build_object('invalid',true); END IF;
 v_norm:=lower(regexp_replace(v_name,'[^[:alnum:]]','','g'));
 SELECT coalesce(jsonb_agg(jsonb_build_object('id',id,'name',game_name,'exact',exact_match) ORDER BY exact_match DESC, prefix_match DESC, length(game_name)), '[]'::jsonb)
 INTO v_matches FROM (
   SELECT p.id,p.game_name,
    (lower(btrim(p.game_name))=lower(btrim(v_name))) exact_match,
    (lower(regexp_replace(p.game_name,'[^[:alnum:]]','','g')) LIKE v_norm||'%') prefix_match
   FROM public.alliance_members p
   WHERE p.alliance_id=v_alliance AND p.archived_at IS NULL AND p.acc_user_id IS NULL
    AND length(v_norm)>=3 AND (
      lower(regexp_replace(p.game_name,'[^[:alnum:]]','','g')) LIKE v_norm||'%' OR
      v_norm LIKE lower(regexp_replace(p.game_name,'[^[:alnum:]]','','g'))||'%' OR
      (length(v_norm)>=5 AND left(lower(regexp_replace(p.game_name,'[^[:alnum:]]','','g')),5)=left(v_norm,5))
    )
   ORDER BY exact_match DESC,prefix_match DESC,length(p.game_name)
   LIMIT 8
 ) q;
 RETURN jsonb_build_object('matches',v_matches,'alliance_id',v_alliance);
END $fn$;

CREATE OR REPLACE FUNCTION public.acc_join_alliance_identity_checked(p_invite_code text,p_game_player_name text,p_existing_roster_id uuid DEFAULT NULL,p_create_new boolean DEFAULT false)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO '' AS $fn$
DECLARE v_actor uuid:=(SELECT auth.uid()); v_name text; v_alliance uuid; v_existing public.alliance_members%rowtype;
 v_count int; v_request uuid; v_candidate_count int; v_norm text;
BEGIN
 IF v_actor IS NULL THEN RAISE EXCEPTION 'Authentication required' USING ERRCODE='42501'; END IF;
 IF p_create_new IS NULL OR (p_create_new AND p_existing_roster_id IS NOT NULL) THEN RAISE EXCEPTION 'Invalid identity choice' USING ERRCODE='22023'; END IF;
 v_name:=public.acc_validate_game_player_name(p_game_player_name);
 SELECT i.alliance_id INTO v_alliance FROM public.alliance_invites i WHERE i.invite_code=upper(btrim(p_invite_code)) AND i.is_active LIMIT 1;
 IF v_alliance IS NULL THEN RAISE EXCEPTION 'Invalid invitation' USING ERRCODE='22023'; END IF;
 PERFORM 1 FROM public.alliances WHERE id=v_alliance FOR UPDATE;
 IF EXISTS(SELECT 1 FROM public.alliance_memberships WHERE alliance_id=v_alliance AND user_id=v_actor) THEN RAISE EXCEPTION 'Already joined' USING ERRCODE='23505'; END IF;
 SELECT id INTO v_request FROM public.acc_alliance_join_requests WHERE alliance_id=v_alliance AND requester_id=v_actor AND status='pending' LIMIT 1;
 IF v_request IS NOT NULL THEN RETURN jsonb_build_object('status','pending','reason','existing_request','request_id',v_request); END IF;
 IF p_existing_roster_id IS NOT NULL THEN
   SELECT * INTO v_existing FROM public.alliance_members WHERE alliance_id=v_alliance AND id=p_existing_roster_id AND archived_at IS NULL FOR UPDATE;
   IF NOT FOUND OR v_existing.acc_user_id IS NOT NULL THEN RAISE EXCEPTION 'Existing player unavailable' USING ERRCODE='22023'; END IF;
   -- Use canonical name so the existing approval RPC can link without renaming.
   INSERT INTO public.acc_alliance_join_requests(alliance_id,requester_id,player_name,existing_roster_id,reason)
   VALUES(v_alliance,v_actor,v_existing.game_name,v_existing.id,'link_existing') RETURNING id INTO v_request;
   RETURN jsonb_build_object('status','pending','reason','link_existing','request_id',v_request);
 END IF;
 IF NOT p_create_new THEN RAISE EXCEPTION 'Choose an existing player or explicitly confirm a new one' USING ERRCODE='22023'; END IF;
 v_norm:=lower(regexp_replace(v_name,'[^[:alnum:]]','','g'));
 SELECT count(*) INTO v_candidate_count FROM public.alliance_members p WHERE p.alliance_id=v_alliance AND p.archived_at IS NULL AND length(v_norm)>=3 AND (
    lower(regexp_replace(p.game_name,'[^[:alnum:]]','','g')) LIKE v_norm||'%' OR
    v_norm LIKE lower(regexp_replace(p.game_name,'[^[:alnum:]]','','g'))||'%' OR
    (length(v_norm)>=5 AND left(lower(regexp_replace(p.game_name,'[^[:alnum:]]','','g')),5)=left(v_norm,5))
 );
 SELECT count(*) INTO v_count FROM public.alliance_members WHERE alliance_id=v_alliance AND archived_at IS NULL;
 IF v_candidate_count>0 OR v_count>=100 THEN
   INSERT INTO public.acc_alliance_join_requests(alliance_id,requester_id,player_name,existing_roster_id,reason)
   VALUES(v_alliance,v_actor,v_name,NULL,CASE WHEN v_candidate_count>0 THEN 'identity_review' ELSE 'capacity' END) RETURNING id INTO v_request;
   RETURN jsonb_build_object('status','pending','reason',CASE WHEN v_candidate_count>0 THEN 'identity_review' ELSE 'capacity' END,'request_id',v_request);
 END IF;
 INSERT INTO public.alliance_memberships(alliance_id,user_id,role,rank,game_player_name,invited_by)
 VALUES(v_alliance,v_actor,'viewer','R1',v_name,v_actor);
 RETURN jsonb_build_object('status','joined','alliance_id',v_alliance,'role','viewer','game_player_name',v_name);
END $fn$;
REVOKE ALL ON FUNCTION public.acc_preview_join_identity(text,text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.acc_join_alliance_identity_checked(text,text,uuid,boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.acc_preview_join_identity(text,text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.acc_join_alliance_identity_checked(text,text,uuid,boolean) TO authenticated;

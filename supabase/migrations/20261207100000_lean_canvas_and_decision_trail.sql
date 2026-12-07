-- Lean Canvas ve karar izi.
--
-- Ürünün değer önerisi "fikrin kanvasını versiyonlayın, değişiklikleri
-- karşılaştırın, hangi kararın sizi bugüne getirdiğini izleyin". Bu
-- migration o vaadin veri tarafını kuruyor:
--
--   1. idea_versions.canvas: Lean Canvas blokları. Problem ve müşteri
--      segmenti zaten problem_statement / target_audience kolonlarında
--      tutuluyor (projeler de onları miras alıyor), bu yüzden kanvas
--      geri kalan blokları taşır. Her versiyon tam anlık görüntü olduğu
--      için kanvas ayrı bir motor gerektirmeden versiyonlanır.
--   2. idea_versions.change_note / is_pivot: "neden değiştirdik?"
--      Versiyon geçmişi neyin değiştiğini zaten biliyordu; nedenini
--      bilmiyordu.
--   3. move_idea artık iptal gerekçesini silmiyor. Önceden fikir İptal
--      kolonundan çıkarıldığı anda gerekçe NULL'a eziliyordu.
--   4. "Girişim Doğrulama" sistem şablonu.
--   5. metrics şeması: kanvastaki dört temel metrik için salt okunur
--      görünümler (yalnızca service_role / SQL editörü).

-- =========================================================
-- 1-2) idea_versions: kanvas, değişiklik notu, pivot işareti
-- =========================================================
ALTER TABLE idea_versions
  ADD COLUMN canvas jsonb NOT NULL DEFAULT '{}'::jsonb
    CONSTRAINT idea_versions_canvas_is_object CHECK (jsonb_typeof(canvas) = 'object'),
  ADD COLUMN change_note text NULL
    CONSTRAINT idea_versions_change_note_length CHECK (char_length(change_note) <= 1000),
  ADD COLUMN is_pivot boolean NOT NULL DEFAULT false;

-- İstemciden gelen kanvası yalnızca bilinen bloklara ve boş olmayan
-- metinlere indirger. Bilinmeyen anahtarlar sessizce düşer; böylece
-- RPC'ye keyfi büyüklükte JSON gömülemez.
CREATE OR REPLACE FUNCTION public.sanitize_idea_canvas(_canvas jsonb)
RETURNS jsonb
LANGUAGE sql
IMMUTABLE
SET search_path = public
AS $$
  SELECT CASE
    WHEN _canvas IS NULL OR jsonb_typeof(_canvas) <> 'object' THEN '{}'::jsonb
    ELSE COALESCE((
      SELECT jsonb_object_agg(e.key, left(btrim(e.value #>> '{}'), 2000))
      FROM jsonb_each(_canvas) AS e
      WHERE e.key = ANY (ARRAY[
          'existing_alternatives', 'early_adopters', 'value_proposition',
          'solution', 'channels', 'revenue_streams', 'cost_structure',
          'key_metrics', 'unfair_advantage'
        ])
        AND jsonb_typeof(e.value) = 'string'
        AND btrim(e.value #>> '{}') <> ''
    ), '{}'::jsonb)
  END
$$;

-- İmza değiştiği için eski sürümler DROP edilmeli; CREATE OR REPLACE
-- yeni bir overload üretir ve PostgREST PGRST203 ile kırılır
-- (bkz. supabase/tests/idea_versiyon.test.sql).
DROP FUNCTION public.create_idea(uuid, uuid, varchar, text, text, text, impact_effort_level, impact_effort_level);
DROP FUNCTION public.update_idea(uuid, varchar, text, text, text, impact_effort_level, impact_effort_level);

-- (SECURITY DEFINER DEĞİL -- mevcut davranış korunuyor.)
CREATE FUNCTION public.create_idea(
  _workspace_id uuid,
  _column_id uuid,
  _title varchar,
  _content text,
  _problem_statement text DEFAULT NULL,
  _target_audience text DEFAULT NULL,
  _impact_score impact_effort_level DEFAULT 'MEDIUM',
  _effort_score impact_effort_level DEFAULT 'MEDIUM',
  _canvas jsonb DEFAULT '{}'::jsonb
)
RETURNS ideas
LANGUAGE plpgsql
AS $$
DECLARE
  new_idea ideas;
  new_version_id uuid;
BEGIN
  INSERT INTO ideas (workspace_id, column_id, current_version, created_by)
  VALUES (_workspace_id, _column_id, 1, auth.uid())
  RETURNING * INTO new_idea;

  INSERT INTO idea_versions (
    idea_id, version_number, title, content,
    problem_statement, target_audience, impact_score, effort_score,
    canvas, created_by
  )
  VALUES (
    new_idea.id, 1, _title, _content,
    _problem_statement, _target_audience, _impact_score, _effort_score,
    sanitize_idea_canvas(_canvas), auth.uid()
  )
  RETURNING id INTO new_version_id;

  UPDATE ideas
  SET current_version_id = new_version_id
  WHERE id = new_idea.id
  RETURNING * INTO new_idea;

  RETURN new_idea;
END;
$$;

-- Yetki kontrolü aynen korunuyor (bilinçli olarak SECURITY DEFINER DEĞİL;
-- bkz. 20260808171000 migration'ındaki not).
CREATE FUNCTION public.update_idea(
  _idea_id uuid,
  _title varchar,
  _content text,
  _problem_statement text DEFAULT NULL,
  _target_audience text DEFAULT NULL,
  _impact_score impact_effort_level DEFAULT 'MEDIUM',
  _effort_score impact_effort_level DEFAULT 'MEDIUM',
  _canvas jsonb DEFAULT '{}'::jsonb,
  _change_note text DEFAULT NULL,
  _is_pivot boolean DEFAULT false
)
RETURNS ideas
LANGUAGE plpgsql
AS $$
DECLARE
  updated_idea ideas;
  next_version int;
  new_version_id uuid;
  v_created_by uuid;
  v_workspace_id uuid;
BEGIN
  SELECT current_version + 1, created_by, workspace_id
  INTO next_version, v_created_by, v_workspace_id
  FROM ideas WHERE id = _idea_id
  FOR UPDATE;

  IF next_version IS NULL THEN
    RAISE EXCEPTION 'idea not found or access denied';
  END IF;

  IF v_created_by IS DISTINCT FROM auth.uid() AND NOT is_workspace_owner_or_admin(v_workspace_id) THEN
    RAISE EXCEPTION 'permission_denied: only the creator, owner, or admin can edit this idea';
  END IF;

  INSERT INTO idea_versions (
    idea_id, version_number, title, content,
    problem_statement, target_audience, impact_score, effort_score,
    canvas, change_note, is_pivot, created_by
  )
  VALUES (
    _idea_id, next_version, _title, _content,
    _problem_statement, _target_audience, _impact_score, _effort_score,
    sanitize_idea_canvas(_canvas),
    NULLIF(left(btrim(COALESCE(_change_note, '')), 1000), ''),
    COALESCE(_is_pivot, false),
    auth.uid()
  )
  RETURNING id INTO new_version_id;

  UPDATE ideas
  SET current_version = next_version,
      current_version_id = new_version_id,
      updated_at = timezone('utc'::text, now())
  WHERE id = _idea_id
  RETURNING * INTO updated_idea;

  RETURN updated_idea;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.create_idea(uuid, uuid, varchar, text, text, text, impact_effort_level, impact_effort_level, jsonb) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.update_idea(uuid, varchar, text, text, text, impact_effort_level, impact_effort_level, jsonb, text, boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.create_idea(uuid, uuid, varchar, text, text, text, impact_effort_level, impact_effort_level, jsonb) TO authenticated;
GRANT EXECUTE ON FUNCTION public.update_idea(uuid, varchar, text, text, text, impact_effort_level, impact_effort_level, jsonb, text, boolean) TO authenticated;

-- =========================================================
-- 3) move_idea: iptal gerekçesi korunur
-- =========================================================
-- Yeni bir gerekçe geldiyse (İptal kolonuna taşıma) yazılır; gelmediyse
-- mevcut gerekçe yerinde kalır. Fikir İptal'den çıkarılsa bile "neden
-- vazgeçmiştik?" sorusunun cevabı kaybolmaz; arayüz gerekçeyi yalnızca
-- fikir iptal durumundayken ya da arşivde gösterir. Tam geçmiş ayrıca
-- activity_log'a yazılıyor (bkz. app/actions/ideaActions.ts moveIdea).
CREATE OR REPLACE FUNCTION public.move_idea(
  _idea_id uuid,
  _target_column_id uuid,
  _cancellation_reason text DEFAULT NULL
)
RETURNS ideas
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  updated_idea ideas;
  v_workspace_id uuid;
  v_target_workspace_id uuid;
BEGIN
  SELECT workspace_id INTO v_workspace_id FROM ideas WHERE id = _idea_id;

  IF v_workspace_id IS NULL THEN
    RAISE EXCEPTION 'idea not found';
  END IF;

  IF NOT is_workspace_contributor(v_workspace_id) THEN
    RAISE EXCEPTION 'permission_denied: only contributors can move ideas';
  END IF;

  SELECT workspace_id INTO v_target_workspace_id
  FROM kanban_columns
  WHERE id = _target_column_id AND deleted_at IS NULL;

  IF v_target_workspace_id IS DISTINCT FROM v_workspace_id THEN
    RAISE EXCEPTION 'column_not_in_workspace';
  END IF;

  UPDATE ideas
  SET column_id = _target_column_id,
      cancellation_reason = COALESCE(NULLIF(btrim(_cancellation_reason), ''), cancellation_reason),
      updated_at = timezone('utc'::text, now())
  WHERE id = _idea_id
  RETURNING * INTO updated_idea;

  RETURN updated_idea;
END;
$$;

-- =========================================================
-- 4) Girişim Doğrulama sistem şablonu
-- =========================================================
INSERT INTO board_templates (title, columns_config, is_system)
SELECT 'Girişim Doğrulama', '[
  {"title": "Fikir", "status_type": "DRAFT"},
  {"title": "Problem doğrulama", "status_type": "IN_REVIEW"},
  {"title": "Çözüm doğrulama", "status_type": "IN_REVIEW"},
  {"title": "MVP", "status_type": "APPROVED"},
  {"title": "Vazgeçildi", "status_type": "CANCELLED"},
  {"title": "Ürün-pazar uyumu", "status_type": "DONE"}
]'::jsonb, true
WHERE NOT EXISTS (
  SELECT 1 FROM board_templates WHERE is_system AND title = 'Girişim Doğrulama'
);

-- =========================================================
-- 5) Metrikler
-- =========================================================
-- activity_log.meta: olaya ait yapılandırılmış ayrıntı. Şimdilik kart
-- taşımada {from_status, to_status}; "değerlendirilen fikir" tanımı
-- geçmişe dönük ancak bununla doğru hesaplanabilir.
ALTER TABLE activity_log ADD COLUMN meta jsonb NULL;

-- Hesap silindiğinde kişinin geçmiş olayları da siliniyordu; bu, toplu
-- metrikleri geriye dönük değiştiriyordu. Satır kalır, kişiyle bağ kopar.
ALTER TABLE activity_log ALTER COLUMN actor_id DROP NOT NULL;
ALTER TABLE activity_log DROP CONSTRAINT activity_log_actor_id_fkey;
ALTER TABLE activity_log
  ADD CONSTRAINT activity_log_actor_id_fkey
  FOREIGN KEY (actor_id) REFERENCES auth.users(id) ON DELETE SET NULL;

-- Görünümler sahibi (postgres) yetkisiyle çalışır ve RLS'i aşar; bu
-- yüzden şema anon/authenticated'a tamamen kapalı. Yalnızca toplu sayı
-- döndürürler: ad, e-posta, fikir başlığı ya da activity_log.message
-- seçilmez.
CREATE SCHEMA IF NOT EXISTS metrics;
REVOKE ALL ON SCHEMA metrics FROM PUBLIC, anon, authenticated;
GRANT USAGE ON SCHEMA metrics TO service_role;

-- M1: Haftalık aktif ekip. "Aktif" = o hafta fikir oluşturan/güncelleyen,
-- kart taşıyan, oy veren ya da yorum yapan ekip. collaborative_teams,
-- aynı hafta en az iki farklı kişinin hareket ettiği ekipleri sayar.
CREATE VIEW metrics.weekly_active_teams AS
WITH team_weeks AS (
  SELECT
    a.workspace_id,
    date_trunc('week', a.created_at) AS week,
    count(DISTINCT a.actor_id) AS actors
  FROM activity_log a
  JOIN workspaces w ON w.id = a.workspace_id AND w.deleted_at IS NULL
  WHERE a.type IN ('idea_created', 'idea_updated', 'idea_moved', 'idea_voted', 'comment_added')
  GROUP BY 1, 2
)
SELECT
  week::date AS week,
  count(*) AS active_teams,
  count(*) FILTER (WHERE actors >= 2) AS collaborative_teams
FROM team_weeks
GROUP BY 1
ORDER BY 1;

-- M2: Davetle katılan üye. invites_sent, e-posta davetlerini sayar
-- (adres tutulmaz); link paylaşımı sayılamaz, katılım sayılır.
CREATE VIEW metrics.weekly_invites AS
SELECT
  date_trunc('week', created_at)::date AS week,
  count(*) FILTER (WHERE type = 'member_joined') AS members_joined,
  count(*) FILTER (WHERE type = 'invite_sent') AS invites_sent,
  count(*) FILTER (WHERE type = 'workspace_created') AS workspaces_created
FROM activity_log
WHERE type IN ('member_joined', 'invite_sent', 'workspace_created')
GROUP BY 1
ORDER BY 1;

-- M3: Fikirden projeye dönüşüm. Değerlendirilmiş fikir = silinmemiş ve
-- bugün Taslak dışında bir durumda olan ya da geçmişte Taslak dışına
-- taşınmış (activity_log.meta) fikir.
CREATE VIEW metrics.idea_to_project_conversion AS
WITH evaluated AS (
  SELECT i.id
  FROM ideas i
  JOIN kanban_columns c ON c.id = i.column_id
  WHERE i.deleted_at IS NULL AND c.status_type <> 'DRAFT'
  UNION
  SELECT a.idea_id
  FROM activity_log a
  JOIN ideas i ON i.id = a.idea_id AND i.deleted_at IS NULL
  WHERE a.type = 'idea_moved' AND a.meta ->> 'to_status' IS DISTINCT FROM 'DRAFT'
    AND a.meta IS NOT NULL
)
SELECT
  (SELECT count(*) FROM evaluated) AS evaluated_ideas,
  (SELECT count(*) FROM projects p WHERE p.origin_idea_id IN (SELECT id FROM evaluated)) AS converted_ideas,
  round(
    (SELECT count(*) FROM projects p WHERE p.origin_idea_id IN (SELECT id FROM evaluated))::numeric
    / NULLIF((SELECT count(*) FROM evaluated), 0) * 100, 1
  ) AS conversion_rate_pct;

-- M4: Versiyonlanan kanvas. Kanvasında en az bir blok dolu bir fikri
-- en az bir kez güncellemiş ekiplerin, fikri olan ekiplere oranı.
CREATE VIEW metrics.versioned_canvas_rate AS
WITH team_ideas AS (
  SELECT DISTINCT i.workspace_id
  FROM ideas i
  JOIN workspaces w ON w.id = i.workspace_id AND w.deleted_at IS NULL
  WHERE i.deleted_at IS NULL
),
versioned AS (
  SELECT DISTINCT i.workspace_id
  FROM ideas i
  JOIN idea_versions v ON v.idea_id = i.id
  WHERE i.deleted_at IS NULL
    AND v.version_number > 1
    AND (v.canvas <> '{}'::jsonb OR v.problem_statement IS NOT NULL OR v.target_audience IS NOT NULL)
)
SELECT
  (SELECT count(*) FROM team_ideas) AS teams_with_ideas,
  (SELECT count(*) FROM versioned WHERE workspace_id IN (SELECT workspace_id FROM team_ideas)) AS teams_versioning_canvas,
  round(
    (SELECT count(*) FROM versioned WHERE workspace_id IN (SELECT workspace_id FROM team_ideas))::numeric
    / NULLIF((SELECT count(*) FROM team_ideas), 0) * 100, 1
  ) AS versioned_canvas_rate_pct,
  (SELECT count(*) FROM idea_versions WHERE is_pivot) AS pivots_recorded;

REVOKE ALL ON ALL TABLES IN SCHEMA metrics FROM PUBLIC, anon, authenticated;
GRANT SELECT ON ALL TABLES IN SCHEMA metrics TO service_role;

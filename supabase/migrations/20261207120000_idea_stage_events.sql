-- Fikrin aşama geçmişi: hangi sütundan hangisine, kim, ne zaman ve
-- (vazgeçildiyse) neden. Versiyonlar yalnızca içeriği tuttuğu için
-- "hangi aşamadan sonra vazgeçildi / ne zaman yeniden incelemeye alındı"
-- sorusunun cevabı burada.
--
-- Kayıt tetikleyiciyle yazılır: fikir hangi yoldan taşınırsa taşınsın
-- (move_idea, oluşturma, ileride eklenecek başka bir RPC) atlanmaz ve
-- taşıma ile kayıt aynı işlemde olur. Kullanıcıların doğrudan INSERT
-- yetkisi yoktur; böylece geçmiş elle uydurulamaz (activity_log'a ise her
-- üye kendi adına yazabiliyor).

CREATE TABLE idea_stage_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  idea_id uuid NOT NULL REFERENCES ideas(id) ON DELETE CASCADE,
  workspace_id uuid NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  from_column_id uuid NULL REFERENCES kanban_columns(id) ON DELETE SET NULL,
  -- Sütun adı ve türü o anki haliyle saklanır: sütun sonradan yeniden
  -- adlandırılsa ya da silinse de geçmiş aynı kalır.
  from_column_title text NULL,
  from_status status_type NULL,
  to_column_id uuid NULL REFERENCES kanban_columns(id) ON DELETE SET NULL,
  to_column_title text NULL,
  to_status status_type NULL,
  reason text NULL,
  actor_id uuid NULL REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_idea_stage_events_idea ON idea_stage_events (idea_id, created_at);

ALTER TABLE idea_stage_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "workspace_members_can_select_idea_stage_events"
ON idea_stage_events FOR SELECT
USING (is_workspace_member(workspace_id));

REVOKE ALL ON idea_stage_events FROM PUBLIC, anon, authenticated;
GRANT SELECT ON idea_stage_events TO authenticated;

CREATE OR REPLACE FUNCTION public.record_idea_stage_event()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_from kanban_columns;
  v_to kanban_columns;
BEGIN
  IF TG_OP = 'UPDATE' AND NEW.column_id IS NOT DISTINCT FROM OLD.column_id THEN
    RETURN NEW;
  END IF;

  IF TG_OP = 'UPDATE' THEN
    SELECT * INTO v_from FROM kanban_columns WHERE id = OLD.column_id;
  END IF;
  SELECT * INTO v_to FROM kanban_columns WHERE id = NEW.column_id;

  INSERT INTO idea_stage_events (
    idea_id, workspace_id,
    from_column_id, from_column_title, from_status,
    to_column_id, to_column_title, to_status,
    reason, actor_id
  ) VALUES (
    NEW.id, NEW.workspace_id,
    v_from.id, v_from.title, v_from.status_type,
    v_to.id, v_to.title, v_to.status_type,
    -- move_idea gerekçeyi yalnızca İptal sütununa taşırken yazıyor;
    -- diğer geçişlerde eski gerekçe ideas'ta kalsa da buraya taşınmaz.
    CASE WHEN v_to.status_type = 'CANCELLED' THEN NEW.cancellation_reason END,
    auth.uid()
  );

  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.record_idea_stage_event() FROM PUBLIC, anon, authenticated;

CREATE TRIGGER trg_ideas_stage_event
AFTER INSERT OR UPDATE OF column_id ON ideas
FOR EACH ROW
EXECUTE FUNCTION public.record_idea_stage_event();

-- Geçmişi doldur: bu tablodan önceki taşımalar activity_log'da. Sütun adı
-- mesajdan ('...' durumuna taşıdı.) okunur; durum bilgisi varsa meta'dan,
-- yoksa aynı adlı sütundan alınır. Vazgeçme mesajlarında sütun adı yok,
-- yalnızca durum ve gerekçe var.
INSERT INTO idea_stage_events (
  idea_id, workspace_id, from_status, to_column_title, to_status, reason, actor_id, created_at
)
SELECT
  a.idea_id,
  a.workspace_id,
  (a.meta ->> 'from_status')::status_type,
  m.title,
  COALESCE((a.meta ->> 'to_status')::status_type, c.status_type),
  a.meta ->> 'cancellation_reason',
  a.actor_id,
  a.created_at
FROM activity_log a
JOIN ideas i ON i.id = a.idea_id
LEFT JOIN LATERAL (
  SELECT (regexp_match(a.message, '''([^'']*)'' durumuna taşıdı\.$'))[1] AS title
) m ON true
LEFT JOIN LATERAL (
  SELECT k.status_type FROM kanban_columns k
  WHERE k.workspace_id = a.workspace_id AND k.title = m.title
  ORDER BY k.deleted_at NULLS FIRST
  LIMIT 1
) c ON true
WHERE a.type = 'idea_moved';

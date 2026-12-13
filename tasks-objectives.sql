-- Dayly — rubriques Tâches et Objectifs
-- Migration idempotente : n'efface et ne modifie aucune donnée des rubriques existantes.

CREATE TABLE IF NOT EXISTS public.task_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL CHECK (length(trim(name)) BETWEEN 1 AND 40),
  color TEXT NOT NULL DEFAULT '#8da99a',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, name)
);

CREATE TABLE IF NOT EXISTS public.tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  category_id UUID REFERENCES public.task_categories(id) ON DELETE SET NULL,
  title TEXT NOT NULL CHECK (length(trim(title)) BETWEEN 1 AND 140),
  description TEXT NOT NULL DEFAULT '',
  due_date DATE,
  priority TEXT NOT NULL DEFAULT 'normal' CHECK (priority IN ('low','normal','high')),
  is_completed BOOLEAN NOT NULL DEFAULT FALSE,
  completed_at TIMESTAMPTZ,
  archived_at TIMESTAMPTZ,
  series_id UUID,
  recurrence_frequency TEXT CHECK (recurrence_frequency IN ('daily','weekly','monthly')),
  recurrence_end_date DATE,
  recurrence_count INTEGER CHECK (recurrence_count IS NULL OR recurrence_count >= 1),
  occurrence_number INTEGER NOT NULL DEFAULT 1 CHECK (occurrence_number >= 1),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (recurrence_frequency IS NOT NULL OR (recurrence_end_date IS NULL AND recurrence_count IS NULL))
);
CREATE INDEX IF NOT EXISTS tasks_user_due_idx ON public.tasks(user_id, due_date, created_at DESC);
CREATE INDEX IF NOT EXISTS tasks_user_completed_idx ON public.tasks(user_id, is_completed, archived_at, completed_at DESC);
CREATE INDEX IF NOT EXISTS tasks_series_idx ON public.tasks(user_id, series_id, occurrence_number);
CREATE INDEX IF NOT EXISTS task_categories_user_idx ON public.task_categories(user_id, name);

ALTER TABLE public.task_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users manage their task categories" ON public.task_categories;
CREATE POLICY "Users manage their task categories" ON public.task_categories FOR ALL TO authenticated USING(auth.uid()=user_id) WITH CHECK(auth.uid()=user_id);
DROP POLICY IF EXISTS "Users manage their tasks" ON public.tasks;
CREATE POLICY "Users manage their tasks" ON public.tasks FOR ALL TO authenticated
  USING(auth.uid()=user_id)
  WITH CHECK(auth.uid()=user_id AND (
    category_id IS NULL OR EXISTS (SELECT 1 FROM public.task_categories c WHERE c.id=category_id AND c.user_id=auth.uid())
  ));
GRANT SELECT, INSERT, UPDATE, DELETE ON public.task_categories, public.tasks TO authenticated;

CREATE TABLE IF NOT EXISTS public.objective_domains (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL CHECK (length(trim(name)) BETWEEN 1 AND 50),
  color TEXT NOT NULL DEFAULT '#8da99a',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, name)
);

CREATE TABLE IF NOT EXISTS public.objectives (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  domain_id UUID REFERENCES public.objective_domains(id) ON DELETE SET NULL,
  title TEXT NOT NULL CHECK (length(trim(title)) BETWEEN 1 AND 120),
  description TEXT NOT NULL DEFAULT '',
  start_date DATE,
  target_date DATE,
  progress_mode TEXT NOT NULL DEFAULT 'manual' CHECK (progress_mode IN ('manual','automatic')),
  progress NUMERIC(5,2) NOT NULL DEFAULT 0 CHECK (progress BETWEEN 0 AND 100),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','achieved','archived')),
  achieved_at TIMESTAMPTZ,
  archived_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS public.objective_steps (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  objective_id UUID NOT NULL REFERENCES public.objectives(id) ON DELETE CASCADE,
  title TEXT NOT NULL CHECK (length(trim(title)) BETWEEN 1 AND 140),
  is_completed BOOLEAN NOT NULL DEFAULT FALSE,
  position INTEGER NOT NULL DEFAULT 0,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS objective_domains_user_idx ON public.objective_domains(user_id, name);
CREATE INDEX IF NOT EXISTS objectives_user_status_idx ON public.objectives(user_id, status, created_at DESC);
CREATE INDEX IF NOT EXISTS objective_steps_objective_idx ON public.objective_steps(user_id, objective_id, position, created_at);

ALTER TABLE public.objective_domains ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.objectives ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.objective_steps ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users manage their objective domains" ON public.objective_domains;
CREATE POLICY "Users manage their objective domains" ON public.objective_domains FOR ALL TO authenticated USING(auth.uid()=user_id) WITH CHECK(auth.uid()=user_id);
DROP POLICY IF EXISTS "Users manage their objectives" ON public.objectives;
CREATE POLICY "Users manage their objectives" ON public.objectives FOR ALL TO authenticated
  USING(auth.uid()=user_id)
  WITH CHECK(auth.uid()=user_id AND (
    domain_id IS NULL OR EXISTS (SELECT 1 FROM public.objective_domains d WHERE d.id=domain_id AND d.user_id=auth.uid())
  ));
DROP POLICY IF EXISTS "Users manage their objective steps" ON public.objective_steps;
CREATE POLICY "Users manage their objective steps" ON public.objective_steps FOR ALL TO authenticated USING(
  auth.uid()=user_id AND EXISTS (SELECT 1 FROM public.objectives o WHERE o.id=objective_id AND o.user_id=auth.uid())
) WITH CHECK(
  auth.uid()=user_id AND EXISTS (SELECT 1 FROM public.objectives o WHERE o.id=objective_id AND o.user_id=auth.uid())
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.objective_domains, public.objectives, public.objective_steps TO authenticated;

-- L'accès invité reste strictement en lecture seule et conserve toutes les rubriques existantes.
CREATE OR REPLACE FUNCTION public.get_dayly_guest_data(invite_code TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE target_owner UUID; result JSONB;
BEGIN
  SELECT owner_id INTO target_owner FROM public.dayly_view_invites WHERE code = UPPER(TRIM(invite_code));
  IF target_owner IS NULL THEN RETURN NULL; END IF;
  SELECT jsonb_build_object(
    'assignments', COALESCE((SELECT jsonb_agg(to_jsonb(x)) FROM public.assignments x WHERE x.user_id=target_owner),'[]'::jsonb),
    'grades', COALESCE((SELECT jsonb_agg(to_jsonb(x)) FROM public.grades x WHERE x.user_id=target_owner),'[]'::jsonb),
    'personal_notes', COALESCE((SELECT jsonb_agg(to_jsonb(x)) FROM public.personal_notes x WHERE x.user_id=target_owner),'[]'::jsonb),
    'agenda_events', COALESCE((SELECT jsonb_agg(to_jsonb(x)) FROM public.agenda_events x WHERE x.user_id=target_owner),'[]'::jsonb),
    'volley_matches', COALESCE((SELECT jsonb_agg(to_jsonb(x)) FROM public.volley_matches x WHERE x.user_id=target_owner),'[]'::jsonb),
    'budget_entries', COALESCE((SELECT jsonb_agg(to_jsonb(x)) FROM public.budget_entries x WHERE x.user_id=target_owner),'[]'::jsonb),
    'budget_categories', COALESCE((SELECT jsonb_agg(to_jsonb(x)) FROM public.budget_categories x WHERE x.user_id=target_owner),'[]'::jsonb),
    'budget_goals', COALESCE((SELECT jsonb_agg(to_jsonb(x)) FROM public.budget_goals x WHERE x.user_id=target_owner),'[]'::jsonb),
    'budget_goal_contributions', COALESCE((SELECT jsonb_agg(to_jsonb(x)) FROM public.budget_goal_contributions x WHERE x.user_id=target_owner),'[]'::jsonb),
    'projects', COALESCE((SELECT jsonb_agg(to_jsonb(x)) FROM public.projects x WHERE x.user_id=target_owner),'[]'::jsonb),
    'project_tasks', COALESCE((SELECT jsonb_agg(to_jsonb(x)) FROM public.project_tasks x WHERE x.user_id=target_owner),'[]'::jsonb),
    'task_categories', COALESCE((SELECT jsonb_agg(to_jsonb(x)) FROM public.task_categories x WHERE x.user_id=target_owner),'[]'::jsonb),
    'tasks', COALESCE((SELECT jsonb_agg(to_jsonb(x)) FROM public.tasks x WHERE x.user_id=target_owner),'[]'::jsonb),
    'objective_domains', COALESCE((SELECT jsonb_agg(to_jsonb(x)) FROM public.objective_domains x WHERE x.user_id=target_owner),'[]'::jsonb),
    'objectives', COALESCE((SELECT jsonb_agg(to_jsonb(x)) FROM public.objectives x WHERE x.user_id=target_owner),'[]'::jsonb),
    'objective_steps', COALESCE((SELECT jsonb_agg(to_jsonb(x)) FROM public.objective_steps x WHERE x.user_id=target_owner),'[]'::jsonb)
  ) INTO result;
  RETURN result;
END;
$$;
REVOKE ALL ON FUNCTION public.get_dayly_guest_data(TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_dayly_guest_data(TEXT) TO anon, authenticated;
NOTIFY pgrst, 'reload schema';

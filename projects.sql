-- Dayly — rubrique Projets
-- Migration idempotente : crée les projets et leurs étapes sans toucher aux autres données.

CREATE TABLE IF NOT EXISTS public.projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL CHECK (length(trim(title)) BETWEEN 1 AND 90),
  description TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','completed','archived')),
  due_date DATE,
  color TEXT NOT NULL DEFAULT '#668b75',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS projects_user_created_idx ON public.projects(user_id,created_at DESC);
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can view their own projects" ON public.projects;
CREATE POLICY "Users can view their own projects" ON public.projects FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users can insert their own projects" ON public.projects;
CREATE POLICY "Users can insert their own projects" ON public.projects FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users can update their own projects" ON public.projects;
CREATE POLICY "Users can update their own projects" ON public.projects FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users can delete their own projects" ON public.projects;
CREATE POLICY "Users can delete their own projects" ON public.projects FOR DELETE TO authenticated USING (auth.uid() = user_id);
GRANT SELECT,INSERT,UPDATE,DELETE ON public.projects TO authenticated;

CREATE TABLE IF NOT EXISTS public.project_tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL CHECK (length(trim(title)) BETWEEN 1 AND 140),
  due_date DATE,
  is_completed BOOLEAN NOT NULL DEFAULT FALSE,
  position INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS project_tasks_user_project_idx ON public.project_tasks(user_id,project_id,position,created_at);
ALTER TABLE public.project_tasks ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can view their own project tasks" ON public.project_tasks;
CREATE POLICY "Users can view their own project tasks" ON public.project_tasks FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users can insert their own project tasks" ON public.project_tasks;
CREATE POLICY "Users can insert their own project tasks" ON public.project_tasks FOR INSERT TO authenticated WITH CHECK (
  auth.uid() = user_id AND EXISTS (SELECT 1 FROM public.projects p WHERE p.id = project_id AND p.user_id = auth.uid())
);
DROP POLICY IF EXISTS "Users can update their own project tasks" ON public.project_tasks;
CREATE POLICY "Users can update their own project tasks" ON public.project_tasks FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (
  auth.uid() = user_id AND EXISTS (SELECT 1 FROM public.projects p WHERE p.id = project_id AND p.user_id = auth.uid())
);
DROP POLICY IF EXISTS "Users can delete their own project tasks" ON public.project_tasks;
CREATE POLICY "Users can delete their own project tasks" ON public.project_tasks FOR DELETE TO authenticated USING (auth.uid() = user_id);
GRANT SELECT,INSERT,UPDATE,DELETE ON public.project_tasks TO authenticated;

-- Étendre l'accès invité en lecture seule aux projets et à leurs étapes.
CREATE OR REPLACE FUNCTION public.get_dayly_guest_data(invite_code TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE target_owner UUID; result JSONB;
BEGIN
  SELECT owner_id INTO target_owner
  FROM public.dayly_view_invites
  WHERE code = UPPER(TRIM(invite_code));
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
    'project_tasks', COALESCE((SELECT jsonb_agg(to_jsonb(x)) FROM public.project_tasks x WHERE x.user_id=target_owner),'[]'::jsonb)
  ) INTO result;
  RETURN result;
END;
$$;
REVOKE ALL ON FUNCTION public.get_dayly_guest_data(TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_dayly_guest_data(TEXT) TO anon, authenticated;
NOTIFY pgrst, 'reload schema';

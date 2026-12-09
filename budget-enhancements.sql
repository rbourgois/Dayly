-- Migration Budget autonome et idempotente.
-- Elle crée les tables manquantes sans supprimer ni réinitialiser les données existantes.

CREATE TABLE IF NOT EXISTS public.budget_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('income','expense')),
  category TEXT NOT NULL,
  amount NUMERIC(12,2) NOT NULL CHECK (amount > 0),
  description TEXT NOT NULL DEFAULT '',
  entry_date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.budget_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('income','expense')),
  name TEXT NOT NULL CHECK (length(trim(name)) BETWEEN 1 AND 40),
  color TEXT NOT NULL DEFAULT '#8da77b',
  icon TEXT NOT NULL DEFAULT '●',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id,type,name)
);

CREATE TABLE IF NOT EXISTS public.budget_goals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL CHECK (length(trim(name)) BETWEEN 1 AND 70),
  target_amount NUMERIC(12,2) NOT NULL CHECK (target_amount > 0),
  saved_amount NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (saved_amount >= 0),
  target_date DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Compléter les anciennes installations sans toucher aux lignes déjà enregistrées.
ALTER TABLE public.budget_categories
  ADD COLUMN IF NOT EXISTS color TEXT NOT NULL DEFAULT '#8da77b',
  ADD COLUMN IF NOT EXISTS icon TEXT NOT NULL DEFAULT '●';

ALTER TABLE public.budget_entries ALTER COLUMN id SET DEFAULT gen_random_uuid();
ALTER TABLE public.budget_categories ALTER COLUMN id SET DEFAULT gen_random_uuid();
ALTER TABLE public.budget_goals ALTER COLUMN id SET DEFAULT gen_random_uuid();

CREATE INDEX IF NOT EXISTS budget_entries_user_date_idx
  ON public.budget_entries(user_id, entry_date DESC, created_at DESC);
CREATE INDEX IF NOT EXISTS budget_categories_user_idx
  ON public.budget_categories(user_id, type, name);
CREATE INDEX IF NOT EXISTS budget_goals_user_idx
  ON public.budget_goals(user_id, created_at DESC);

ALTER TABLE public.budget_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.budget_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.budget_goals ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their own budget entries" ON public.budget_entries;
CREATE POLICY "Users can view their own budget entries" ON public.budget_entries
  FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users can insert their own budget entries" ON public.budget_entries;
CREATE POLICY "Users can insert their own budget entries" ON public.budget_entries
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users can update their own budget entries" ON public.budget_entries;
CREATE POLICY "Users can update their own budget entries" ON public.budget_entries
  FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users can delete their own budget entries" ON public.budget_entries;
CREATE POLICY "Users can delete their own budget entries" ON public.budget_entries
  FOR DELETE TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can view their own budget categories" ON public.budget_categories;
CREATE POLICY "Users can view their own budget categories" ON public.budget_categories
  FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users can insert their own budget categories" ON public.budget_categories;
CREATE POLICY "Users can insert their own budget categories" ON public.budget_categories
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users can update their own budget categories" ON public.budget_categories;
CREATE POLICY "Users can update their own budget categories" ON public.budget_categories
  FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users can delete their own budget categories" ON public.budget_categories;
CREATE POLICY "Users can delete their own budget categories" ON public.budget_categories
  FOR DELETE TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can view their own budget goals" ON public.budget_goals;
CREATE POLICY "Users can view their own budget goals" ON public.budget_goals
  FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users can insert their own budget goals" ON public.budget_goals;
CREATE POLICY "Users can insert their own budget goals" ON public.budget_goals
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users can update their own budget goals" ON public.budget_goals;
CREATE POLICY "Users can update their own budget goals" ON public.budget_goals
  FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users can delete their own budget goals" ON public.budget_goals;
CREATE POLICY "Users can delete their own budget goals" ON public.budget_goals
  FOR DELETE TO authenticated USING (auth.uid() = user_id);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.budget_entries TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.budget_categories TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.budget_goals TO authenticated;

-- Historique des versements sur les objectifs.
CREATE TABLE IF NOT EXISTS public.budget_goal_contributions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  goal_id UUID NOT NULL REFERENCES public.budget_goals(id) ON DELETE CASCADE,
  amount NUMERIC(12,2) NOT NULL CHECK (amount > 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS budget_goal_contributions_user_idx
  ON public.budget_goal_contributions(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS budget_goal_contributions_goal_idx
  ON public.budget_goal_contributions(goal_id, created_at DESC);
ALTER TABLE public.budget_goal_contributions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can view their own budget goal contributions" ON public.budget_goal_contributions;
CREATE POLICY "Users can view their own budget goal contributions" ON public.budget_goal_contributions
  FOR SELECT TO authenticated USING (auth.uid() = user_id);
GRANT SELECT ON public.budget_goal_contributions TO authenticated;

-- RPC transactionnelle : la contribution et le solde sont enregistrés ensemble.
CREATE OR REPLACE FUNCTION public.add_budget_goal_contribution(p_goal_id UUID, p_amount NUMERIC)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  updated_goal public.budget_goals;
  new_contribution public.budget_goal_contributions;
BEGIN
  IF auth.uid() IS NULL OR p_amount IS NULL OR p_amount <= 0 THEN
    RAISE EXCEPTION 'Montant ou authentification invalide';
  END IF;
  UPDATE public.budget_goals
    SET saved_amount = saved_amount + ROUND(p_amount, 2)
    WHERE id = p_goal_id AND user_id = auth.uid()
      AND saved_amount + ROUND(p_amount, 2) <= target_amount
    RETURNING * INTO updated_goal;
  IF updated_goal.id IS NULL THEN
    RAISE EXCEPTION 'Objectif introuvable ou montant supérieur au reste à économiser';
  END IF;
  INSERT INTO public.budget_goal_contributions(user_id, goal_id, amount)
    VALUES (auth.uid(), p_goal_id, ROUND(p_amount, 2))
    RETURNING * INTO new_contribution;
  RETURN jsonb_build_object('goal', to_jsonb(updated_goal), 'contribution', to_jsonb(new_contribution));
END;
$$;
REVOKE ALL ON FUNCTION public.add_budget_goal_contribution(UUID, NUMERIC) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.add_budget_goal_contribution(UUID, NUMERIC) TO authenticated;

-- Données du Budget accessibles en consultation invitée (lecture seule).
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
    'budget_goal_contributions', COALESCE((SELECT jsonb_agg(to_jsonb(x)) FROM public.budget_goal_contributions x WHERE x.user_id=target_owner),'[]'::jsonb)
  ) INTO result;
  RETURN result;
END;
$$;
REVOKE ALL ON FUNCTION public.get_dayly_guest_data(TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_dayly_guest_data(TEXT) TO anon, authenticated;

NOTIFY pgrst, 'reload schema';


-- Budget initial attribué à chaque catégorie. Les mouvements restent calculés
-- depuis les opérations existantes : aucun historique n'est supprimé.
ALTER TABLE public.budget_categories
  ADD COLUMN IF NOT EXISTS budget_amount NUMERIC(12,2) NOT NULL DEFAULT 0;

NOTIFY pgrst, 'reload schema';

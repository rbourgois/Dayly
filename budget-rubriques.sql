-- Dayly — migration des catégories vers des rubriques neutres
-- À exécuter une seule fois dans Supabase > SQL Editor.
-- Les opérations existantes sont conservées.

ALTER TABLE public.budget_categories
  ADD COLUMN IF NOT EXISTS budget_amount NUMERIC(12,2) NOT NULL DEFAULT 0;

-- Si un même nom existe en double (ancienne séparation revenus/dépenses),
-- on regroupe les enveloppes en conservant la somme des budgets attribués.
WITH ranked AS (
  SELECT
    id,
    user_id,
    name,
    SUM(COALESCE(budget_amount, 0)) OVER (PARTITION BY user_id, name) AS merged_budget,
    ROW_NUMBER() OVER (PARTITION BY user_id, name ORDER BY created_at, id) AS position
  FROM public.budget_categories
)
UPDATE public.budget_categories AS category
SET budget_amount = ranked.merged_budget
FROM ranked
WHERE category.id = ranked.id
  AND ranked.position = 1;

-- Les doublons sont supprimés de la table des rubriques uniquement.
-- Les opérations ne sont pas supprimées : elles restent liées par leur nom.
WITH ranked AS (
  SELECT
    id,
    ROW_NUMBER() OVER (PARTITION BY user_id, name ORDER BY created_at, id) AS position
  FROM public.budget_categories
)
DELETE FROM public.budget_categories AS category
USING ranked
WHERE category.id = ranked.id
  AND ranked.position > 1;

-- Le champ type reste présent pour compatibilité avec l'ancien schéma,
-- mais toutes les rubriques utilisent désormais une valeur neutre.
UPDATE public.budget_categories
SET type = 'expense'
WHERE type <> 'expense';

-- Empêche de recréer deux rubriques portant exactement le même nom
-- pour un même utilisateur.
CREATE UNIQUE INDEX IF NOT EXISTS budget_categories_user_name_unique
  ON public.budget_categories (user_id, name);

NOTIFY pgrst, 'reload schema';


-- Renommage atomique d'une rubrique et mise à jour de toutes ses opérations.
-- SECURITY INVOKER conserve les contrôles RLS de l'utilisateur connecté.
CREATE OR REPLACE FUNCTION public.rename_budget_rubric(
  p_rubric_id TEXT,
  p_new_name TEXT,
  p_color TEXT,
  p_icon TEXT,
  p_budget_amount NUMERIC
)
RETURNS public.budget_categories
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
DECLARE
  v_category public.budget_categories;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Authentification requise.';
  END IF;

  IF NULLIF(BTRIM(p_new_name), '') IS NULL THEN
    RAISE EXCEPTION 'Le nom de la rubrique est obligatoire.';
  END IF;

  IF p_budget_amount IS NULL OR p_budget_amount < 0 THEN
    RAISE EXCEPTION 'Le budget doit être positif ou nul.';
  END IF;

  SELECT *
  INTO v_category
  FROM public.budget_categories
  WHERE id::TEXT = p_rubric_id
    AND user_id = auth.uid()
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Rubrique introuvable ou accès refusé.';
  END IF;

  -- Les deux UPDATE sont dans la même transaction PostgreSQL.
  UPDATE public.budget_entries
  SET category = BTRIM(p_new_name)
  WHERE user_id = auth.uid()
    AND category = v_category.name;

  UPDATE public.budget_categories
  SET name = BTRIM(p_new_name),
      color = p_color,
      icon = p_icon,
      budget_amount = p_budget_amount
  WHERE id::TEXT = p_rubric_id
    AND user_id = auth.uid()
  RETURNING * INTO v_category;

  RETURN v_category;
END;
$$;

GRANT EXECUTE ON FUNCTION public.rename_budget_rubric(TEXT, TEXT, TEXT, TEXT, NUMERIC) TO authenticated;

NOTIFY pgrst, 'reload schema';

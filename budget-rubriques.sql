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

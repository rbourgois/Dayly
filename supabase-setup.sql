-- Dayly — configuration initiale Supabase
-- À exécuter une seule fois dans Supabase > SQL Editor.

create table if not exists public.assignments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  subject text not null,
  due_date date not null,
  is_evaluation boolean not null default false,
  completed boolean not null default false,
  planned_dates date[] not null default '{}',
  created_at timestamptz not null default now()
);

create index if not exists assignments_user_id_idx
  on public.assignments (user_id);

alter table public.assignments enable row level security;

drop policy if exists "Users can view their own assignments" on public.assignments;
create policy "Users can view their own assignments"
  on public.assignments for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert their own assignments" on public.assignments;
create policy "Users can insert their own assignments"
  on public.assignments for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update their own assignments" on public.assignments;
create policy "Users can update their own assignments"
  on public.assignments for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete their own assignments" on public.assignments;
create policy "Users can delete their own assignments"
  on public.assignments for delete
  using (auth.uid() = user_id);

grant select, insert, update, delete on public.assignments to authenticated;


-- Notes et moyennes personnelles
create table if not exists public.grades (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  subject text not null,
  grade numeric(7,2) not null check (grade >= 0),
  grade_max numeric(7,2) not null default 20 check (grade_max > 0 and grade <= grade_max),
  coefficient numeric(5,2) not null default 1 check (coefficient > 0 and coefficient <= 20),
  created_at timestamptz not null default now()
);
create index if not exists grades_user_id_idx on public.grades (user_id);
alter table public.grades enable row level security;
drop policy if exists "Users can view their own grades" on public.grades;
create policy "Users can view their own grades" on public.grades for select using (auth.uid() = user_id);
drop policy if exists "Users can insert their own grades" on public.grades;
create policy "Users can insert their own grades" on public.grades for insert with check (auth.uid() = user_id);
drop policy if exists "Users can update their own grades" on public.grades;
create policy "Users can update their own grades" on public.grades for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "Users can delete their own grades" on public.grades;
create policy "Users can delete their own grades" on public.grades for delete using (auth.uid() = user_id);
grant select, insert, update, delete on public.grades to authenticated;


-- Mise à jour pour les notes avec barème personnalisable (à exécuter sur un projet déjà configuré)
alter table public.grades
  add column if not exists grade_max numeric(7,2) not null default 20;
alter table public.grades
  alter column grade type numeric(7,2),
  drop constraint if exists grades_grade_check;
alter table public.grades
  add constraint grades_grade_nonnegative_check check (grade >= 0),
  add constraint grades_grade_max_check check (grade_max > 0 and grade <= grade_max);


-- Agenda : événements personnels
CREATE TABLE IF NOT EXISTS public.agenda_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  location TEXT,
  event_date DATE NOT NULL,
  start_time TIME,
  end_time TIME,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT agenda_events_valid_time CHECK (
    end_time IS NULL OR (start_time IS NOT NULL AND end_time > start_time)
  )
);

ALTER TABLE public.agenda_events ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their own agenda events" ON public.agenda_events;
CREATE POLICY "Users can view their own agenda events"
  ON public.agenda_events FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert their own agenda events" ON public.agenda_events;
CREATE POLICY "Users can insert their own agenda events"
  ON public.agenda_events FOR INSERT
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update their own agenda events" ON public.agenda_events;
CREATE POLICY "Users can update their own agenda events"
  ON public.agenda_events FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete their own agenda events" ON public.agenda_events;
CREATE POLICY "Users can delete their own agenda events"
  ON public.agenda_events FOR DELETE
  USING (auth.uid() = user_id);


-- Volley : matchs, résultats de tournois et statistiques
CREATE TABLE IF NOT EXISTS public.volley_matches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  category TEXT NOT NULL CHECK (category IN ('Cadet', 'Adulte M', 'Adulte F')),
  match_date DATE NOT NULL,
  team_name TEXT,
  opponent TEXT,
  winner TEXT,
  loser TEXT,
  my_result TEXT CHECK (my_result IN ('win', 'loss')),
  sets_for INTEGER CHECK (sets_for BETWEEN 0 AND 5),
  sets_against INTEGER CHECK (sets_against BETWEEN 0 AND 5),
  tournament_name TEXT,
  placement INTEGER CHECK (placement >= 1),
  teams_count INTEGER CHECK (teams_count >= 1),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT volley_match_data_valid CHECK (
    (category = 'Cadet'
      AND tournament_name IS NOT NULL
      AND placement IS NOT NULL
      AND teams_count IS NOT NULL
      AND placement <= teams_count
      AND team_name IS NULL
      AND opponent IS NULL)
    OR
    (category IN ('Adulte M', 'Adulte F')
      AND team_name IS NOT NULL
      AND opponent IS NOT NULL
      AND winner IS NOT NULL
      AND loser IS NOT NULL
      AND my_result IS NOT NULL
      AND sets_for IS NOT NULL
      AND sets_against IS NOT NULL
      AND sets_for <> sets_against
      AND tournament_name IS NULL
      AND placement IS NULL
      AND teams_count IS NULL)
  )
);

CREATE INDEX IF NOT EXISTS volley_matches_user_date_idx
  ON public.volley_matches (user_id, match_date DESC);

ALTER TABLE public.volley_matches ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their own volley matches" ON public.volley_matches;
CREATE POLICY "Users can view their own volley matches"
  ON public.volley_matches FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert their own volley matches" ON public.volley_matches;
CREATE POLICY "Users can insert their own volley matches"
  ON public.volley_matches FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete their own volley matches" ON public.volley_matches;
CREATE POLICY "Users can delete their own volley matches"
  ON public.volley_matches FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

GRANT SELECT, INSERT, DELETE ON public.volley_matches TO authenticated;


-- Volley : calendrier des matchs et saisie du résultat après la rencontre
ALTER TABLE public.volley_matches
  ADD COLUMN IF NOT EXISTS scheduled_time TIME,
  ADD COLUMN IF NOT EXISTS venue TEXT CHECK (venue IN ('Domicile', 'Extérieur')),
  ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'completed' CHECK (status IN ('scheduled', 'completed'));

ALTER TABLE public.volley_matches DROP CONSTRAINT IF EXISTS volley_match_data_valid;
ALTER TABLE public.volley_matches ADD CONSTRAINT volley_match_data_valid CHECK (
  (status = 'scheduled' AND (
    (category = 'Cadet' AND tournament_name IS NOT NULL AND placement IS NULL AND teams_count IS NULL)
    OR (category IN ('Adulte M','Adulte F') AND team_name IS NOT NULL AND opponent IS NOT NULL AND winner IS NULL AND loser IS NULL AND my_result IS NULL AND sets_for IS NULL AND sets_against IS NULL)
  ))
  OR
  (status = 'completed' AND (
    (category = 'Cadet' AND tournament_name IS NOT NULL AND placement IS NOT NULL AND teams_count IS NOT NULL AND placement <= teams_count AND team_name IS NULL AND opponent IS NULL)
    OR (category IN ('Adulte M','Adulte F') AND team_name IS NOT NULL AND opponent IS NOT NULL AND winner IS NOT NULL AND loser IS NOT NULL AND my_result IS NOT NULL AND sets_for IS NOT NULL AND sets_against IS NOT NULL AND sets_for <> sets_against AND tournament_name IS NULL AND placement IS NULL AND teams_count IS NULL)
  ))
);
DROP POLICY IF EXISTS "Users can update their own volley matches" ON public.volley_matches;
CREATE POLICY "Users can update their own volley matches" ON public.volley_matches FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.volley_matches TO authenticated;


-- Partage Dayly en lecture seule : un compte invité peut lire les données du propriétaire.
CREATE TABLE IF NOT EXISTS public.dayly_view_invites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  code TEXT NOT NULL UNIQUE,
  claimed_by UUID UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  claimed_at TIMESTAMPTZ
);
ALTER TABLE public.dayly_view_invites ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Owners can create view invites" ON public.dayly_view_invites;
CREATE POLICY "Owners can create view invites" ON public.dayly_view_invites
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = owner_id);
DROP POLICY IF EXISTS "Owners can read their view invites" ON public.dayly_view_invites;
CREATE POLICY "Owners can read their view invites" ON public.dayly_view_invites
  FOR SELECT TO authenticated USING (auth.uid() = owner_id);
GRANT INSERT, SELECT ON public.dayly_view_invites TO authenticated;

CREATE TABLE IF NOT EXISTS public.dayly_view_access (
  owner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  viewer_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (owner_id, viewer_id),
  CHECK (owner_id <> viewer_id)
);
ALTER TABLE public.dayly_view_access ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.dayly_view_access FROM anon, authenticated;
GRANT SELECT ON public.dayly_view_access TO authenticated;
DROP POLICY IF EXISTS "Users can view their own Dayly sharing links" ON public.dayly_view_access;
CREATE POLICY "Users can view their own Dayly sharing links" ON public.dayly_view_access
  FOR SELECT TO authenticated USING (auth.uid() = viewer_id OR auth.uid() = owner_id);

CREATE OR REPLACE FUNCTION public.claim_dayly_view_access(invite_code TEXT)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  target_owner UUID;
  current_viewer UUID := auth.uid();
BEGIN
  IF current_viewer IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;
  UPDATE public.dayly_view_invites
    SET claimed_by = current_viewer, claimed_at = NOW()
    WHERE code = UPPER(TRIM(invite_code)) AND claimed_by IS NULL
    RETURNING owner_id INTO target_owner;
  IF target_owner IS NULL THEN
    RAISE EXCEPTION 'Invalid or already used invite code';
  END IF;
  INSERT INTO public.dayly_view_access(owner_id, viewer_id)
    VALUES (target_owner, current_viewer);
  RETURN target_owner;
END;
$$;

CREATE OR REPLACE FUNCTION public.get_dayly_view_owner()
RETURNS UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT owner_id FROM public.dayly_view_access WHERE viewer_id = auth.uid() LIMIT 1;
$$;
REVOKE ALL ON FUNCTION public.claim_dayly_view_access(TEXT) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.get_dayly_view_owner() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.claim_dayly_view_access(TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_dayly_view_owner() TO authenticated;

-- Lecture seule : policies SELECT additionnelles sur les quatre rubriques.
DROP POLICY IF EXISTS "Viewers can read shared assignments" ON public.assignments;
CREATE POLICY "Viewers can read shared assignments" ON public.assignments
  FOR SELECT TO authenticated USING (
    EXISTS (SELECT 1 FROM public.dayly_view_access a WHERE a.owner_id = assignments.user_id AND a.viewer_id = auth.uid())
  );
DROP POLICY IF EXISTS "Viewers can read shared grades" ON public.grades;
CREATE POLICY "Viewers can read shared grades" ON public.grades
  FOR SELECT TO authenticated USING (
    EXISTS (SELECT 1 FROM public.dayly_view_access a WHERE a.owner_id = grades.user_id AND a.viewer_id = auth.uid())
  );
DROP POLICY IF EXISTS "Viewers can read shared agenda events" ON public.agenda_events;
CREATE POLICY "Viewers can read shared agenda events" ON public.agenda_events
  FOR SELECT TO authenticated USING (
    EXISTS (SELECT 1 FROM public.dayly_view_access a WHERE a.owner_id = agenda_events.user_id AND a.viewer_id = auth.uid())
  );
DROP POLICY IF EXISTS "Viewers can read shared volley matches" ON public.volley_matches;
CREATE POLICY "Viewers can read shared volley matches" ON public.volley_matches
  FOR SELECT TO authenticated USING (
    EXISTS (SELECT 1 FROM public.dayly_view_access a WHERE a.owner_id = volley_matches.user_id AND a.viewer_id = auth.uid())
  );


-- Accès invité sans compte : le code est un secret de consultation révocable.
GRANT DELETE ON public.dayly_view_invites TO authenticated;
DROP POLICY IF EXISTS "Owners can revoke their view invites" ON public.dayly_view_invites;
CREATE POLICY "Owners can revoke their view invites" ON public.dayly_view_invites
  FOR DELETE TO authenticated USING (auth.uid() = owner_id);

CREATE OR REPLACE FUNCTION public.get_dayly_guest_data(invite_code TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  target_owner UUID;
  result JSONB;
BEGIN
  SELECT owner_id INTO target_owner
  FROM public.dayly_view_invites
  WHERE code = UPPER(TRIM(invite_code));

  IF target_owner IS NULL THEN
    RETURN NULL;
  END IF;

  SELECT jsonb_build_object(
    'assignments', COALESCE((SELECT jsonb_agg(to_jsonb(x)) FROM public.assignments x WHERE x.user_id = target_owner), '[]'::jsonb),
    'grades', COALESCE((SELECT jsonb_agg(to_jsonb(x)) FROM public.grades x WHERE x.user_id = target_owner), '[]'::jsonb),
    'agenda_events', COALESCE((SELECT jsonb_agg(to_jsonb(x)) FROM public.agenda_events x WHERE x.user_id = target_owner), '[]'::jsonb),
    'volley_matches', COALESCE((SELECT jsonb_agg(to_jsonb(x)) FROM public.volley_matches x WHERE x.user_id = target_owner), '[]'::jsonb)
  ) INTO result;

  RETURN result;
END;
$$;

REVOKE ALL ON FUNCTION public.get_dayly_guest_data(TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_dayly_guest_data(TEXT) TO anon, authenticated;


-- Volley : distinguer la compétition indépendamment de la catégorie d'équipe
ALTER TABLE public.volley_matches
  ADD COLUMN IF NOT EXISTS competition TEXT NOT NULL DEFAULT 'Championnat';

ALTER TABLE public.volley_matches
  DROP CONSTRAINT IF EXISTS volley_matches_competition_check;
ALTER TABLE public.volley_matches
  ADD CONSTRAINT volley_matches_competition_check
  CHECK (competition IN ('Championnat', 'Coupe de France', 'Coupe du Nord'));

NOTIFY pgrst, 'reload schema';


-- Bloc-notes personnel et date réelle de fin des devoirs
ALTER TABLE public.assignments
  ADD COLUMN IF NOT EXISTS completed_at TIMESTAMPTZ;

CREATE TABLE IF NOT EXISTS public.personal_notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  color TEXT NOT NULL DEFAULT 'blue' CHECK (color IN ('blue', 'yellow', 'green', 'pink', 'purple')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS personal_notes_user_updated_idx
  ON public.personal_notes (user_id, updated_at DESC);
ALTER TABLE public.personal_notes ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can view their own personal notes" ON public.personal_notes;
CREATE POLICY "Users can view their own personal notes" ON public.personal_notes
  FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users can insert their own personal notes" ON public.personal_notes;
CREATE POLICY "Users can insert their own personal notes" ON public.personal_notes
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users can update their own personal notes" ON public.personal_notes;
CREATE POLICY "Users can update their own personal notes" ON public.personal_notes
  FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users can delete their own personal notes" ON public.personal_notes;
CREATE POLICY "Users can delete their own personal notes" ON public.personal_notes
  FOR DELETE TO authenticated USING (auth.uid() = user_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.personal_notes TO authenticated;

CREATE OR REPLACE FUNCTION public.get_dayly_guest_data(invite_code TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  target_owner UUID;
  result JSONB;
BEGIN
  SELECT owner_id INTO target_owner
  FROM public.dayly_view_invites
  WHERE code = UPPER(TRIM(invite_code));
  IF target_owner IS NULL THEN RETURN NULL; END IF;
  SELECT jsonb_build_object(
    'assignments', COALESCE((SELECT jsonb_agg(to_jsonb(x)) FROM public.assignments x WHERE x.user_id = target_owner), '[]'::jsonb),
    'grades', COALESCE((SELECT jsonb_agg(to_jsonb(x)) FROM public.grades x WHERE x.user_id = target_owner), '[]'::jsonb),
    'personal_notes', COALESCE((SELECT jsonb_agg(to_jsonb(x)) FROM public.personal_notes x WHERE x.user_id = target_owner), '[]'::jsonb),
    'agenda_events', COALESCE((SELECT jsonb_agg(to_jsonb(x)) FROM public.agenda_events x WHERE x.user_id = target_owner), '[]'::jsonb),
    'volley_matches', COALESCE((SELECT jsonb_agg(to_jsonb(x)) FROM public.volley_matches x WHERE x.user_id = target_owner), '[]'::jsonb)
  ) INTO result;
  RETURN result;
END;
$$;
REVOKE ALL ON FUNCTION public.get_dayly_guest_data(TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_dayly_guest_data(TEXT) TO anon, authenticated;
NOTIFY pgrst, 'reload schema';


-- Correction pour les bases Dayly déjà créées :
-- générer automatiquement l'identifiant de chaque nouveau devoir.
ALTER TABLE public.assignments
  ALTER COLUMN id SET DEFAULT gen_random_uuid();


-- Budget personnel : revenus et dépenses propres à chaque utilisateur.
CREATE TABLE IF NOT EXISTS public.budget_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('income', 'expense')),
  category TEXT NOT NULL,
  amount NUMERIC(12,2) NOT NULL CHECK (amount > 0),
  description TEXT NOT NULL DEFAULT '',
  entry_date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS budget_entries_user_date_idx
  ON public.budget_entries (user_id, entry_date DESC, created_at DESC);
ALTER TABLE public.budget_entries ENABLE ROW LEVEL SECURITY;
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
GRANT SELECT, INSERT, UPDATE, DELETE ON public.budget_entries TO authenticated;
NOTIFY pgrst, 'reload schema';


-- Budget évolué : catégories personnalisées et objectifs d'épargne.
CREATE TABLE IF NOT EXISTS public.budget_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('income','expense')),
  name TEXT NOT NULL CHECK (length(trim(name)) BETWEEN 1 AND 40),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, type, name)
);
CREATE INDEX IF NOT EXISTS budget_categories_user_idx ON public.budget_categories(user_id,type,name);
ALTER TABLE public.budget_categories ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can view their own budget categories" ON public.budget_categories;
CREATE POLICY "Users can view their own budget categories" ON public.budget_categories FOR SELECT TO authenticated USING(auth.uid()=user_id);
DROP POLICY IF EXISTS "Users can insert their own budget categories" ON public.budget_categories;
CREATE POLICY "Users can insert their own budget categories" ON public.budget_categories FOR INSERT TO authenticated WITH CHECK(auth.uid()=user_id);
DROP POLICY IF EXISTS "Users can update their own budget categories" ON public.budget_categories;
CREATE POLICY "Users can update their own budget categories" ON public.budget_categories FOR UPDATE TO authenticated USING(auth.uid()=user_id) WITH CHECK(auth.uid()=user_id);
DROP POLICY IF EXISTS "Users can delete their own budget categories" ON public.budget_categories;
CREATE POLICY "Users can delete their own budget categories" ON public.budget_categories FOR DELETE TO authenticated USING(auth.uid()=user_id);
GRANT SELECT,INSERT,UPDATE,DELETE ON public.budget_categories TO authenticated;

CREATE TABLE IF NOT EXISTS public.budget_goals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL CHECK (length(trim(name)) BETWEEN 1 AND 70),
  target_amount NUMERIC(12,2) NOT NULL CHECK (target_amount > 0),
  saved_amount NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (saved_amount >= 0),
  target_date DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS budget_goals_user_idx ON public.budget_goals(user_id,created_at DESC);
ALTER TABLE public.budget_goals ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can view their own budget goals" ON public.budget_goals;
CREATE POLICY "Users can view their own budget goals" ON public.budget_goals FOR SELECT TO authenticated USING(auth.uid()=user_id);
DROP POLICY IF EXISTS "Users can insert their own budget goals" ON public.budget_goals;
CREATE POLICY "Users can insert their own budget goals" ON public.budget_goals FOR INSERT TO authenticated WITH CHECK(auth.uid()=user_id);
DROP POLICY IF EXISTS "Users can update their own budget goals" ON public.budget_goals;
CREATE POLICY "Users can update their own budget goals" ON public.budget_goals FOR UPDATE TO authenticated USING(auth.uid()=user_id) WITH CHECK(auth.uid()=user_id);
DROP POLICY IF EXISTS "Users can delete their own budget goals" ON public.budget_goals;
CREATE POLICY "Users can delete their own budget goals" ON public.budget_goals FOR DELETE TO authenticated USING(auth.uid()=user_id);
GRANT SELECT,INSERT,UPDATE,DELETE ON public.budget_goals TO authenticated;

-- Étendre les données disponibles en consultation invitée.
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
    'budget_goals', COALESCE((SELECT jsonb_agg(to_jsonb(x)) FROM public.budget_goals x WHERE x.user_id=target_owner),'[]'::jsonb)
  ) INTO result;
  RETURN result;
END;
$$;
REVOKE ALL ON FUNCTION public.get_dayly_guest_data(TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_dayly_guest_data(TEXT) TO anon, authenticated;
NOTIFY pgrst, 'reload schema';


-- Réparation complète du module Budget (migration idempotente).
-- Crée les tables manquantes sans effacer les données déjà présentes.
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

ALTER TABLE public.budget_entries ALTER COLUMN id SET DEFAULT gen_random_uuid();
ALTER TABLE public.budget_categories ALTER COLUMN id SET DEFAULT gen_random_uuid();
ALTER TABLE public.budget_goals ALTER COLUMN id SET DEFAULT gen_random_uuid();

CREATE INDEX IF NOT EXISTS budget_entries_user_date_idx
  ON public.budget_entries(user_id,entry_date DESC,created_at DESC);
CREATE INDEX IF NOT EXISTS budget_categories_user_idx
  ON public.budget_categories(user_id,type,name);
CREATE INDEX IF NOT EXISTS budget_goals_user_idx
  ON public.budget_goals(user_id,created_at DESC);

ALTER TABLE public.budget_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.budget_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.budget_goals ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their own budget entries" ON public.budget_entries;
CREATE POLICY "Users can view their own budget entries" ON public.budget_entries
  FOR SELECT TO authenticated USING(auth.uid()=user_id);
DROP POLICY IF EXISTS "Users can insert their own budget entries" ON public.budget_entries;
CREATE POLICY "Users can insert their own budget entries" ON public.budget_entries
  FOR INSERT TO authenticated WITH CHECK(auth.uid()=user_id);
DROP POLICY IF EXISTS "Users can update their own budget entries" ON public.budget_entries;
CREATE POLICY "Users can update their own budget entries" ON public.budget_entries
  FOR UPDATE TO authenticated USING(auth.uid()=user_id) WITH CHECK(auth.uid()=user_id);
DROP POLICY IF EXISTS "Users can delete their own budget entries" ON public.budget_entries;
CREATE POLICY "Users can delete their own budget entries" ON public.budget_entries
  FOR DELETE TO authenticated USING(auth.uid()=user_id);

DROP POLICY IF EXISTS "Users can view their own budget categories" ON public.budget_categories;
CREATE POLICY "Users can view their own budget categories" ON public.budget_categories
  FOR SELECT TO authenticated USING(auth.uid()=user_id);
DROP POLICY IF EXISTS "Users can insert their own budget categories" ON public.budget_categories;
CREATE POLICY "Users can insert their own budget categories" ON public.budget_categories
  FOR INSERT TO authenticated WITH CHECK(auth.uid()=user_id);
DROP POLICY IF EXISTS "Users can update their own budget categories" ON public.budget_categories;
CREATE POLICY "Users can update their own budget categories" ON public.budget_categories
  FOR UPDATE TO authenticated USING(auth.uid()=user_id) WITH CHECK(auth.uid()=user_id);
DROP POLICY IF EXISTS "Users can delete their own budget categories" ON public.budget_categories;
CREATE POLICY "Users can delete their own budget categories" ON public.budget_categories
  FOR DELETE TO authenticated USING(auth.uid()=user_id);

DROP POLICY IF EXISTS "Users can view their own budget goals" ON public.budget_goals;
CREATE POLICY "Users can view their own budget goals" ON public.budget_goals
  FOR SELECT TO authenticated USING(auth.uid()=user_id);
DROP POLICY IF EXISTS "Users can insert their own budget goals" ON public.budget_goals;
CREATE POLICY "Users can insert their own budget goals" ON public.budget_goals
  FOR INSERT TO authenticated WITH CHECK(auth.uid()=user_id);
DROP POLICY IF EXISTS "Users can update their own budget goals" ON public.budget_goals;
CREATE POLICY "Users can update their own budget goals" ON public.budget_goals
  FOR UPDATE TO authenticated USING(auth.uid()=user_id) WITH CHECK(auth.uid()=user_id);
DROP POLICY IF EXISTS "Users can delete their own budget goals" ON public.budget_goals;
CREATE POLICY "Users can delete their own budget goals" ON public.budget_goals
  FOR DELETE TO authenticated USING(auth.uid()=user_id);

GRANT SELECT,INSERT,UPDATE,DELETE ON public.budget_entries TO authenticated;
GRANT SELECT,INSERT,UPDATE,DELETE ON public.budget_categories TO authenticated;
GRANT SELECT,INSERT,UPDATE,DELETE ON public.budget_goals TO authenticated;

NOTIFY pgrst, 'reload schema';

-- Budget : supprimer les catégories préremplies inutilisées.
-- Les catégories liées à une opération sont conservées pour préserver son classement.
DELETE FROM public.budget_categories c
WHERE c.name IN (
  'Alimentation', 'Logement', 'Transport', 'Santé', 'Loisirs',
  'Shopping', 'Abonnements', 'Études', 'Sport', 'Cadeaux', 'Autre',
  'Salaire', 'Argent de poche', 'Bourse', 'Remboursement', 'Vente'
)
AND NOT EXISTS (
  SELECT 1
  FROM public.budget_entries e
  WHERE e.user_id = c.user_id
    AND e.type = c.type
    AND e.category = c.name
);

NOTIFY pgrst, 'reload schema';


-- Améliorations Budget : personnalisation des catégories et historique des contributions.
ALTER TABLE public.budget_categories
  ADD COLUMN IF NOT EXISTS color TEXT NOT NULL DEFAULT '#8da77b',
  ADD COLUMN IF NOT EXISTS icon TEXT NOT NULL DEFAULT '●';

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

-- Mise à jour des données visibles par les invités en lecture seule.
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
    'budget_goal_contributions', COALESCE((SELECT jsonb_agg(to_jsonb(x)) FROM public.budget_goal_contributions x WHERE x.user_id=target_owner),'[]'::jsonb)
  ) INTO result;
  RETURN result;
END;
$$;
REVOKE ALL ON FUNCTION public.get_dayly_guest_data(TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_dayly_guest_data(TEXT) TO anon, authenticated;
NOTIFY pgrst, 'reload schema';

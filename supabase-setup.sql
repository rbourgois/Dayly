-- Dayly — configuration initiale Supabase
-- À exécuter une seule fois dans Supabase > SQL Editor.

create table if not exists public.assignments (
  id uuid primary key,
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

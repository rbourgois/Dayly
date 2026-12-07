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

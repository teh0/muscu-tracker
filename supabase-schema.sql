-- Muscu Tracker - Supabase Database Schema
-- Exécuter ce script dans l'éditeur SQL de Supabase

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================
-- TABLE: users
-- =====================================================
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  name TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =====================================================
-- TABLE: muscle_groups
-- =====================================================
CREATE TABLE IF NOT EXISTS public.muscle_groups (
  id BIGSERIAL PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =====================================================
-- TABLE: equipment_types
-- =====================================================
CREATE TABLE IF NOT EXISTS public.equipment_types (
  id BIGSERIAL PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =====================================================
-- TABLE: exercises
-- =====================================================
CREATE TABLE IF NOT EXISTS public.exercises (
  id BIGSERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  muscle_group_id BIGINT NOT NULL REFERENCES public.muscle_groups(id) ON DELETE RESTRICT,
  equipment_type_id BIGINT NOT NULL REFERENCES public.equipment_types(id) ON DELETE RESTRICT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =====================================================
-- TABLE: programs
-- =====================================================
CREATE TABLE IF NOT EXISTS public.programs (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =====================================================
-- TABLE: workout_templates
-- =====================================================
CREATE TABLE IF NOT EXISTS public.workout_templates (
  id BIGSERIAL PRIMARY KEY,
  program_id BIGINT NOT NULL REFERENCES public.programs(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  day_of_week INTEGER CHECK (day_of_week >= 0 AND day_of_week <= 6),
  "order" INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =====================================================
-- TABLE: workout_exercises
-- =====================================================
CREATE TABLE IF NOT EXISTS public.workout_exercises (
  id BIGSERIAL PRIMARY KEY,
  workout_template_id BIGINT NOT NULL REFERENCES public.workout_templates(id) ON DELETE CASCADE,
  exercise_id BIGINT NOT NULL REFERENCES public.exercises(id) ON DELETE CASCADE,
  "order" INTEGER NOT NULL DEFAULT 0,
  sets INTEGER NOT NULL,
  reps TEXT NOT NULL,
  rest_time INTEGER,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =====================================================
-- TABLE: workout_sessions
-- =====================================================
CREATE TABLE IF NOT EXISTS public.workout_sessions (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  workout_template_id BIGINT REFERENCES public.workout_templates(id) ON DELETE SET NULL,
  date TIMESTAMPTZ NOT NULL,
  completed_at TIMESTAMPTZ,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =====================================================
-- TABLE: exercise_results
-- =====================================================
CREATE TABLE IF NOT EXISTS public.exercise_results (
  id BIGSERIAL PRIMARY KEY,
  workout_session_id BIGINT NOT NULL REFERENCES public.workout_sessions(id) ON DELETE CASCADE,
  exercise_id BIGINT NOT NULL REFERENCES public.exercises(id) ON DELETE CASCADE,
  set_number INTEGER NOT NULL,
  reps INTEGER NOT NULL,
  weight DECIMAL(6, 2),
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =====================================================
-- INDEXES pour optimiser les performances
-- =====================================================

-- Users
CREATE INDEX IF NOT EXISTS idx_users_email ON public.users(email);

-- Muscle Groups
CREATE INDEX IF NOT EXISTS idx_muscle_groups_slug ON public.muscle_groups(slug);

-- Equipment Types
CREATE INDEX IF NOT EXISTS idx_equipment_types_slug ON public.equipment_types(slug);

-- Exercises
CREATE INDEX IF NOT EXISTS idx_exercises_muscle_group_id ON public.exercises(muscle_group_id);
CREATE INDEX IF NOT EXISTS idx_exercises_equipment_type_id ON public.exercises(equipment_type_id);
CREATE INDEX IF NOT EXISTS idx_exercises_name ON public.exercises(name);

-- Programs
CREATE INDEX IF NOT EXISTS idx_programs_user_id ON public.programs(user_id);

-- Workout Templates
CREATE INDEX IF NOT EXISTS idx_workout_templates_program_id ON public.workout_templates(program_id);

-- Workout Exercises
CREATE INDEX IF NOT EXISTS idx_workout_exercises_workout_template_id ON public.workout_exercises(workout_template_id);
CREATE INDEX IF NOT EXISTS idx_workout_exercises_exercise_id ON public.workout_exercises(exercise_id);

-- Workout Sessions
CREATE INDEX IF NOT EXISTS idx_workout_sessions_user_id ON public.workout_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_workout_sessions_date ON public.workout_sessions(date);
CREATE INDEX IF NOT EXISTS idx_workout_sessions_workout_template_id ON public.workout_sessions(workout_template_id);

-- Exercise Results
CREATE INDEX IF NOT EXISTS idx_exercise_results_workout_session_id ON public.exercise_results(workout_session_id);
CREATE INDEX IF NOT EXISTS idx_exercise_results_exercise_id ON public.exercise_results(exercise_id);

-- =====================================================
-- TRIGGERS pour auto-update updated_at
-- =====================================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Users
CREATE TRIGGER update_users_updated_at
  BEFORE UPDATE ON public.users
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Muscle Groups
CREATE TRIGGER update_muscle_groups_updated_at
  BEFORE UPDATE ON public.muscle_groups
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Equipment Types
CREATE TRIGGER update_equipment_types_updated_at
  BEFORE UPDATE ON public.equipment_types
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Exercises
CREATE TRIGGER update_exercises_updated_at
  BEFORE UPDATE ON public.exercises
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Programs
CREATE TRIGGER update_programs_updated_at
  BEFORE UPDATE ON public.programs
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Workout Templates
CREATE TRIGGER update_workout_templates_updated_at
  BEFORE UPDATE ON public.workout_templates
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Workout Exercises
CREATE TRIGGER update_workout_exercises_updated_at
  BEFORE UPDATE ON public.workout_exercises
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Workout Sessions
CREATE TRIGGER update_workout_sessions_updated_at
  BEFORE UPDATE ON public.workout_sessions
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Exercise Results
CREATE TRIGGER update_exercise_results_updated_at
  BEFORE UPDATE ON public.exercise_results
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- ROW LEVEL SECURITY (RLS)
-- =====================================================

-- Enable RLS on all tables
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.muscle_groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.equipment_types ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exercises ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.programs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workout_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workout_exercises ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workout_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exercise_results ENABLE ROW LEVEL SECURITY;

-- =====================================================
-- POLICIES: users
-- =====================================================

-- Users can read their own data
CREATE POLICY "Users can read their own data"
  ON public.users FOR SELECT
  USING (auth.uid() = id);

-- Users can update their own data
CREATE POLICY "Users can update their own data"
  ON public.users FOR UPDATE
  USING (auth.uid() = id);

-- Users can insert their own data
CREATE POLICY "Users can insert their own data"
  ON public.users FOR INSERT
  WITH CHECK (auth.uid() = id);

-- =====================================================
-- POLICIES: muscle_groups
-- =====================================================

-- Everyone can read muscle groups
CREATE POLICY "Everyone can read muscle groups"
  ON public.muscle_groups FOR SELECT
  USING (true);

-- Authenticated users can create muscle groups
CREATE POLICY "Authenticated users can create muscle groups"
  ON public.muscle_groups FOR INSERT
  WITH CHECK (auth.role() = 'authenticated');

-- Authenticated users can update muscle groups
CREATE POLICY "Authenticated users can update muscle groups"
  ON public.muscle_groups FOR UPDATE
  USING (auth.role() = 'authenticated');

-- Authenticated users can delete muscle groups
CREATE POLICY "Authenticated users can delete muscle groups"
  ON public.muscle_groups FOR DELETE
  USING (auth.role() = 'authenticated');

-- =====================================================
-- POLICIES: equipment_types
-- =====================================================

-- Everyone can read equipment types
CREATE POLICY "Everyone can read equipment types"
  ON public.equipment_types FOR SELECT
  USING (true);

-- Authenticated users can create equipment types
CREATE POLICY "Authenticated users can create equipment types"
  ON public.equipment_types FOR INSERT
  WITH CHECK (auth.role() = 'authenticated');

-- Authenticated users can update equipment types
CREATE POLICY "Authenticated users can update equipment types"
  ON public.equipment_types FOR UPDATE
  USING (auth.role() = 'authenticated');

-- Authenticated users can delete equipment types
CREATE POLICY "Authenticated users can delete equipment types"
  ON public.equipment_types FOR DELETE
  USING (auth.role() = 'authenticated');

-- =====================================================
-- POLICIES: exercises
-- =====================================================

-- Everyone can read exercises
CREATE POLICY "Everyone can read exercises"
  ON public.exercises FOR SELECT
  USING (true);

-- Authenticated users can create exercises
CREATE POLICY "Authenticated users can create exercises"
  ON public.exercises FOR INSERT
  WITH CHECK (auth.role() = 'authenticated');

-- Authenticated users can update exercises
CREATE POLICY "Authenticated users can update exercises"
  ON public.exercises FOR UPDATE
  USING (auth.role() = 'authenticated');

-- Authenticated users can delete exercises
CREATE POLICY "Authenticated users can delete exercises"
  ON public.exercises FOR DELETE
  USING (auth.role() = 'authenticated');

-- =====================================================
-- POLICIES: programs
-- =====================================================

-- Users can read their own programs
CREATE POLICY "Users can read their own programs"
  ON public.programs FOR SELECT
  USING (auth.uid() = user_id);

-- Users can create their own programs
CREATE POLICY "Users can create their own programs"
  ON public.programs FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Users can update their own programs
CREATE POLICY "Users can update their own programs"
  ON public.programs FOR UPDATE
  USING (auth.uid() = user_id);

-- Users can delete their own programs
CREATE POLICY "Users can delete their own programs"
  ON public.programs FOR DELETE
  USING (auth.uid() = user_id);

-- =====================================================
-- POLICIES: workout_templates
-- =====================================================

-- Users can read workout templates from their programs
CREATE POLICY "Users can read workout templates from their programs"
  ON public.workout_templates FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM public.programs
    WHERE programs.id = workout_templates.program_id
    AND programs.user_id = auth.uid()
  ));

-- Users can create workout templates in their programs
CREATE POLICY "Users can create workout templates in their programs"
  ON public.workout_templates FOR INSERT
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.programs
    WHERE programs.id = workout_templates.program_id
    AND programs.user_id = auth.uid()
  ));

-- Users can update workout templates in their programs
CREATE POLICY "Users can update workout templates in their programs"
  ON public.workout_templates FOR UPDATE
  USING (EXISTS (
    SELECT 1 FROM public.programs
    WHERE programs.id = workout_templates.program_id
    AND programs.user_id = auth.uid()
  ));

-- Users can delete workout templates in their programs
CREATE POLICY "Users can delete workout templates in their programs"
  ON public.workout_templates FOR DELETE
  USING (EXISTS (
    SELECT 1 FROM public.programs
    WHERE programs.id = workout_templates.program_id
    AND programs.user_id = auth.uid()
  ));

-- =====================================================
-- POLICIES: workout_exercises
-- =====================================================

-- Users can read workout exercises from their workout templates
CREATE POLICY "Users can read workout exercises from their workout templates"
  ON public.workout_exercises FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM public.workout_templates
    JOIN public.programs ON programs.id = workout_templates.program_id
    WHERE workout_templates.id = workout_exercises.workout_template_id
    AND programs.user_id = auth.uid()
  ));

-- Users can create workout exercises in their workout templates
CREATE POLICY "Users can create workout exercises in their workout templates"
  ON public.workout_exercises FOR INSERT
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.workout_templates
    JOIN public.programs ON programs.id = workout_templates.program_id
    WHERE workout_templates.id = workout_exercises.workout_template_id
    AND programs.user_id = auth.uid()
  ));

-- Users can update workout exercises in their workout templates
CREATE POLICY "Users can update workout exercises in their workout templates"
  ON public.workout_exercises FOR UPDATE
  USING (EXISTS (
    SELECT 1 FROM public.workout_templates
    JOIN public.programs ON programs.id = workout_templates.program_id
    WHERE workout_templates.id = workout_exercises.workout_template_id
    AND programs.user_id = auth.uid()
  ));

-- Users can delete workout exercises in their workout templates
CREATE POLICY "Users can delete workout exercises in their workout templates"
  ON public.workout_exercises FOR DELETE
  USING (EXISTS (
    SELECT 1 FROM public.workout_templates
    JOIN public.programs ON programs.id = workout_templates.program_id
    WHERE workout_templates.id = workout_exercises.workout_template_id
    AND programs.user_id = auth.uid()
  ));

-- =====================================================
-- POLICIES: workout_sessions
-- =====================================================

-- Users can read their own workout sessions
CREATE POLICY "Users can read their own workout sessions"
  ON public.workout_sessions FOR SELECT
  USING (auth.uid() = user_id);

-- Users can create their own workout sessions
CREATE POLICY "Users can create their own workout sessions"
  ON public.workout_sessions FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Users can update their own workout sessions
CREATE POLICY "Users can update their own workout sessions"
  ON public.workout_sessions FOR UPDATE
  USING (auth.uid() = user_id);

-- Users can delete their own workout sessions
CREATE POLICY "Users can delete their own workout sessions"
  ON public.workout_sessions FOR DELETE
  USING (auth.uid() = user_id);

-- =====================================================
-- POLICIES: exercise_results
-- =====================================================

-- Users can read exercise results from their workout sessions
CREATE POLICY "Users can read exercise results from their workout sessions"
  ON public.exercise_results FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM public.workout_sessions
    WHERE workout_sessions.id = exercise_results.workout_session_id
    AND workout_sessions.user_id = auth.uid()
  ));

-- Users can create exercise results in their workout sessions
CREATE POLICY "Users can create exercise results in their workout sessions"
  ON public.exercise_results FOR INSERT
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.workout_sessions
    WHERE workout_sessions.id = exercise_results.workout_session_id
    AND workout_sessions.user_id = auth.uid()
  ));

-- Users can update exercise results in their workout sessions
CREATE POLICY "Users can update exercise results in their workout sessions"
  ON public.exercise_results FOR UPDATE
  USING (EXISTS (
    SELECT 1 FROM public.workout_sessions
    WHERE workout_sessions.id = exercise_results.workout_session_id
    AND workout_sessions.user_id = auth.uid()
  ));

-- Users can delete exercise results in their workout sessions
CREATE POLICY "Users can delete exercise results in their workout sessions"
  ON public.exercise_results FOR DELETE
  USING (EXISTS (
    SELECT 1 FROM public.workout_sessions
    WHERE workout_sessions.id = exercise_results.workout_session_id
    AND workout_sessions.user_id = auth.uid()
  ));

-- =====================================================
-- FONCTION: Créer automatiquement un user dans public.users
-- après inscription via Supabase Auth
-- =====================================================

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, email, name)
  VALUES (NEW.id, NEW.email, NEW.raw_user_meta_data->>'name');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger pour créer automatiquement le user
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- =====================================================
-- DONNÉES DE SEED: Groupes musculaires
-- =====================================================

INSERT INTO public.muscle_groups (name, slug, description) VALUES
  ('Pectoraux', 'chest', 'Muscles de la poitrine'),
  ('Dos', 'back', 'Muscles dorsaux'),
  ('Épaules', 'shoulders', 'Deltoïdes'),
  ('Biceps', 'biceps', 'Muscles avant du bras'),
  ('Triceps', 'triceps', 'Muscles arrière du bras'),
  ('Jambes', 'legs', 'Quadriceps, ischio-jambiers, mollets'),
  ('Fessiers', 'glutes', 'Muscles fessiers'),
  ('Abdominaux', 'abs', 'Muscles abdominaux et core'),
  ('Cardio', 'cardio', 'Exercices cardiovasculaires'),
  ('Corps entier', 'full_body', 'Exercices polyarticulaires complets')
ON CONFLICT DO NOTHING;

-- =====================================================
-- DONNÉES DE SEED: Types d'équipement
-- =====================================================

INSERT INTO public.equipment_types (name, slug, description) VALUES
  ('Barre', 'barbell', 'Barre olympique ou standard'),
  ('Haltères', 'dumbbell', 'Haltères libres'),
  ('Machine', 'machine', 'Machines guidées'),
  ('Poulie', 'cable', 'Système de poulies et câbles'),
  ('Poids du corps', 'bodyweight', 'Sans équipement'),
  ('Kettlebell', 'kettlebell', 'Kettlebell/girya'),
  ('Bande de résistance', 'resistance_band', 'Élastiques de résistance'),
  ('Autre', 'other', 'Autre équipement')
ON CONFLICT DO NOTHING;

-- =====================================================
-- DONNÉES DE SEED: Exercices de base
-- =====================================================

INSERT INTO public.exercises (name, description, muscle_group_id, equipment_type_id)
SELECT
  e.name,
  e.description,
  mg.id,
  et.id
FROM (VALUES
  -- Pectoraux
  ('Développé couché', 'Exercice de base pour les pectoraux', 'chest', 'barbell'),
  ('Développé incliné', 'Cible le haut des pectoraux', 'chest', 'barbell'),
  ('Écarté aux haltères', 'Isolation des pectoraux', 'chest', 'dumbbell'),
  ('Pompes', 'Exercice au poids du corps', 'chest', 'bodyweight'),

  -- Dos
  ('Tractions', 'Exercice de base pour le dos', 'back', 'bodyweight'),
  ('Rowing barre', 'Développe l''épaisseur du dos', 'back', 'barbell'),
  ('Tirage vertical', 'Développe la largeur du dos', 'back', 'cable'),
  ('Soulevé de terre', 'Exercice complet du dos', 'back', 'barbell'),

  -- Épaules
  ('Développé militaire', 'Exercice de base pour les épaules', 'shoulders', 'barbell'),
  ('Élévations latérales', 'Isolation des deltoïdes latéraux', 'shoulders', 'dumbbell'),
  ('Oiseau', 'Cible les deltoïdes postérieurs', 'shoulders', 'dumbbell'),

  -- Biceps
  ('Curl barre', 'Exercice de base pour les biceps', 'biceps', 'barbell'),
  ('Curl haltères', 'Permet une rotation naturelle', 'biceps', 'dumbbell'),
  ('Curl marteau', 'Cible le brachial', 'biceps', 'dumbbell'),

  -- Triceps
  ('Dips', 'Exercice de base pour les triceps', 'triceps', 'bodyweight'),
  ('Extension nuque', 'Isolation des triceps', 'triceps', 'dumbbell'),
  ('Poulie haute', 'Isolation et définition', 'triceps', 'cable'),

  -- Jambes
  ('Squat', 'Exercice roi pour les jambes', 'legs', 'barbell'),
  ('Presse à cuisses', 'Alternative au squat', 'legs', 'machine'),
  ('Leg curl', 'Isole les ischio-jambiers', 'legs', 'machine'),
  ('Extension de jambes', 'Isole les quadriceps', 'legs', 'machine'),

  -- Fessiers
  ('Hip thrust', 'Exercice de base pour les fessiers', 'glutes', 'barbell'),
  ('Fentes', 'Travaille fessiers et jambes', 'glutes', 'dumbbell'),

  -- Abdominaux
  ('Crunch', 'Exercice de base pour les abdos', 'abs', 'bodyweight'),
  ('Planche', 'Renforce le core', 'abs', 'bodyweight'),
  ('Russian twist', 'Travaille les obliques', 'abs', 'bodyweight')
) AS e(name, description, muscle_group_slug, equipment_slug)
JOIN public.muscle_groups mg ON mg.slug = e.muscle_group_slug
JOIN public.equipment_types et ON et.slug = e.equipment_slug
ON CONFLICT DO NOTHING;

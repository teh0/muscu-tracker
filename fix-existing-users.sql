-- Fix pour les utilisateurs existants qui se sont inscrits avant la création du trigger
-- Exécuter ce script dans l'éditeur SQL de Supabase

-- Créer les entrées manquantes dans public.users pour tous les utilisateurs auth.users
INSERT INTO public.users (id, email, name)
SELECT
  au.id,
  au.email,
  au.raw_user_meta_data->>'name' as name
FROM auth.users au
LEFT JOIN public.users pu ON au.id = pu.id
WHERE pu.id IS NULL;

-- Vérifier que tous les utilisateurs sont maintenant synchronisés
SELECT
  au.id,
  au.email,
  au.raw_user_meta_data->>'name' as name,
  CASE WHEN pu.id IS NOT NULL THEN '✓ Synchronisé' ELSE '✗ Manquant' END as status
FROM auth.users au
LEFT JOIN public.users pu ON au.id = pu.id;

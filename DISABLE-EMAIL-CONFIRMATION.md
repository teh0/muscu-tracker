# Désactiver la confirmation d'email dans Supabase

Pour faciliter le développement et permettre une connexion immédiate après l'inscription, tu peux désactiver la confirmation d'email dans Supabase.

## Étapes

1. **Va sur ton dashboard Supabase** : https://supabase.com/dashboard
2. **Sélectionne ton projet**
3. **Va dans Authentication** (dans le menu de gauche)
4. **Clique sur "Settings"** (ou "Paramètres")
5. **Descends jusqu'à "Email Auth"**
6. **Désactive "Confirm email"** (ou "Confirmer l'email")
7. **Sauvegarde les changements**

## Résultat

Après cette modification :
- ✅ Lors de l'inscription, la session sera créée immédiatement
- ✅ Tu seras automatiquement connecté après l'inscription
- ✅ Plus besoin de vérifier les emails pendant le développement

## Pour la production

⚠️ **Important** : En production, il est recommandé de **réactiver** la confirmation d'email pour :
- Vérifier que les emails sont valides
- Éviter les inscriptions frauduleuses
- Protéger ton application

## Alternative : Mode développement avec emails auto-confirmés

Si tu veux garder la confirmation active mais faciliter le développement, tu peux :

1. Aller dans **Authentication > Email Templates**
2. Modifier le template de confirmation pour rediriger vers ton localhost
3. Ou utiliser l'option "Auto-confirm users" dans les settings

## Si tu gardes la confirmation d'email activée

Les messages d'erreur ont été améliorés pour indiquer clairement :
- À l'inscription : "Compte créé avec succès ! Veuillez vérifier votre email..."
- À la connexion : "Veuillez confirmer votre email avant de vous connecter..."

Tu recevras un email de Supabase avec un lien de confirmation. Clique dessus pour activer ton compte.

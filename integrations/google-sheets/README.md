# Inscriptions → Google Sheets (exportable en Excel)

Le formulaire de la page **Inscription et téléchargement** envoie chaque dossier à ce script.
Le script :

1. ajoute une ligne dans l'onglet **Inscriptions** d'une feuille Google Sheets (une colonne **Statut** à « En attente » permet de suivre l'acceptation) ;
2. envoie une **confirmation au joueur** ;
3. envoie le **dossier complet** à l'adresse `ADMIN_EMAIL`.

Aucun mot de passe n'est demandé ni stocké. Les courriels partent du compte Gmail qui possède le script (limite gratuite : environ 100 destinataires par jour).

## Installation (10 minutes, une seule fois)

1. Sur [sheets.google.com](https://sheets.google.com), créez une feuille vide, par exemple « Terres Perdues — Inscriptions ».
2. Menu **Extensions > Apps Script**. Remplacez tout le contenu de `Code.gs` par celui de ce dossier, puis enregistrez.
3. **Paramètres du projet** (roue dentée) > **Propriétés du script** > Ajouter :
   `ADMIN_EMAIL` = l'adresse qui doit recevoir les dossiers.
4. **Déployer > Nouveau déploiement** > type **Application Web** :
   - Exécuter en tant que : **Moi**
   - Qui a accès : **Tout le monde**
   - Autorisez l'accès quand Google le demande (« Paramètres avancés > Accéder au projet » si un avertissement s'affiche : c'est votre propre script).
5. Copiez l'**URL de l'application Web** (elle finit par `/exec`). En l'ouvrant dans un navigateur, vous devez voir `{"ok":true,...}`.
6. Branchez cette URL au site :
   - **En local** : créez `site_web/.env.local` avec
     `NEXT_PUBLIC_INSCRIPTION_URL=https://script.google.com/macros/s/.../exec`
     puis redémarrez `npm run dev`.
   - **Site en ligne** : dans GitHub, dépôt > **Settings > Secrets and variables > Actions > Variables** >
     **New repository variable** : `NEXT_PUBLIC_INSCRIPTION_URL` = l'URL. Relancez ensuite le déploiement.

Sans cette URL, le formulaire reste en mode aperçu : il vérifie le dossier mais n'envoie rien.

## Modifier le script plus tard

Après une modification de `Code.gs` : **Déployer > Gérer les déploiements > (crayon) > Version : Nouvelle version**.
L'URL reste la même.

## Excel et autres outils

- **Excel** : Fichier > Télécharger > Microsoft Excel (.xlsx), ou dans Excel : Données > À partir du Web avec le lien de publication CSV de la feuille.
- **Zapier, Make, n8n, Discord, Airtable…** : tous ont un déclencheur « Nouvelle ligne Google Sheets ».

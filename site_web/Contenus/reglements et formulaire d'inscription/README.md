# Pages de communauté — Terres Perdues

## Intégration GitHub Pages

Copier le dossier `communaute` dans le répertoire publié par le workflow GitHub Actions, puis ajouter des liens vers `communaute/reglements.html` et `communaute/inscription.html`. Les liens et ressources sont relatifs, compatibles avec un site de projet sous `/nom-du-depot/`. Aucun framework, CDN, police distante, compilation ou dépendance externe. L'index est une entrée facultative.

## État livré

Règlement complet accepté dans la conversation du 12 décembre 2026, version 1.0. Formulaire responsive, champs obligatoires, confirmation du mot de passe, classes filtrées par race, deux engagements non précochés. Premier ou second personnage. Pour un compte existant, aucun nouveau mot de passe n'est demandé dans cet aperçu.

Mode préparation uniquement : validation et téléchargement local du dossier SANS mot de passe. Aucune candidature envoyée, aucun compte créé, aucune acceptation automatique. Le formulaire ne contient aucun appel réseau, stockage navigateur, analytique ou export de mot de passe. Les champs de mot de passe n'ont pas de `name`; la politique CSP interdit les soumissions et connexions réseau, y compris sans JavaScript. L'aperçu doit rester signalé tant que la réception n'est pas implémentée.

## À connecter avant ouverture

GitHub Pages sert des fichiers statiques. Un backend HTTPS distinct est nécessaire pour recevoir les demandes. Ne jamais envoyer de mots de passe par courriel, GitHub Issues, dépôt ou artefact GitHub Actions. Le backend devra authentifier le compte existant, valider la race/classe, limiter à deux personnages de même race, vérifier l'unicité du compte, enregistrer la version acceptée et la date côté serveur, appliquer la modération manuelle et protéger les accès aux candidatures. Stocker les mots de passe avec un hachage adapté; ne pas les exposer aux modérateurs. La compatibilité avec l'authentification Sphere reste à concevoir. Prévoir limitation de débit, protections anti-abus et politique de conservation/confidentialité avant collecte réelle. Adapter la CSP au seul service autorisé lors du branchement.

La cohérence entre les deux personnages et la limite de comptes ne sont PAS garanties par ce formulaire statique; elles doivent être imposées côté serveur. L'acceptation en aperçu n'est pas enregistrée comme preuve serveur.

Classes lues dans `scripts/Terres_Perdues/Load/Terres_Perdues_creation.scp` et `docs/systeme_creation_personnage.md` : cinq races jouables, 4/4/4/4/3 classes. Varns exclus. Aucune modification des scripts ni des comptes Sphere.

La clause juridique ne prétend pas invalider les poursuites. Faire valider son applicabilité par un juriste avant publication.

Reproduction : `python tools/build_communaute_web.py`. Archive : `artifacts/communaute-site.zip`.

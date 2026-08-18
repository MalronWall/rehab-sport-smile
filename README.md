# Rehab Sport Smile

Site vitrine statique de Rehab Sport Smile, l’activité d’Alexia Faucher. Il présente les problématiques prises en charge, la méthode d’accompagnement, les formules, une foire aux questions et un formulaire de contact.

## Lancer le projet

Le site doit être servi par un serveur HTTP afin que le navigateur puisse charger `alexia.json`.

Depuis la racine du projet, par exemple :

```powershell
python -m http.server 8000
```

Puis ouvrir <http://localhost:8000>. Ouvrir directement `index.html` avec une URL `file://` peut empêcher le chargement du JSON à cause des règles de sécurité du navigateur.

## Fonctionnalités principales

- page responsive adaptée aux écrans mobiles, tablettes et ordinateurs ;
- carrousel horizontal des douleurs sur mobile et tablette, défilable au doigt et animé automatiquement en boucle ;
- cartes du carrousel centrées, avec pause temporaire après une interaction manuelle ;
- FAQ sous forme d’accordéon, avec une seule réponse ouverte à la fois ;
- coordonnées d’Alexia chargées depuis un fichier JSON unique ;
- formulaire de contact validé côté navigateur avec solution de secours par email si l’envoi direct échoue ;
- navigation fluide, header adaptatif et bouton de retour en haut compatible avec les zones sûres des appareils mobiles.

## Configuration d’Alexia

Le fichier [`alexia.json`](./alexia.json) centralise les informations personnelles et professionnelles utilisées par le site :

- `name` : nom affiché ;
- `email` : adresse destinataire du formulaire et adresse de secours ;
- `phone` : numéro professionnel, actuellement vide car il n’était pas fourni ;
- `profession` et `specialty` : intitulés professionnels ;
- `instagram` : libellé et URL du compte Instagram.

Le JSON doit rester valide : conserver les guillemets, les virgules et la structure existante. Une adresse email est indispensable au fonctionnement du formulaire.

## Formulaire de contact

Tous les champs d’identité et de besoin sont obligatoires. Le visiteur doit également renseigner au moins une adresse email ou un numéro de téléphone ; il peut fournir les deux pour laisser davantage de possibilités de réponse.

Les messages sont envoyés à l’adresse définie dans `alexia.json` via FormSubmit. Lors du premier envoi, FormSubmit peut demander à Alexia de confirmer l’adresse destinataire. Si un envoi échoue, le formulaire est remplacé par un lien email prérempli et le contenu saisi reste visible afin de pouvoir être copié.

## Organisation des fichiers

- `index.html` : structure et contenu de la page.
- `alexia.json` : coordonnées et informations configurables d’Alexia.
- `assets/css/styles.css` : point d’entrée des styles.
- `assets/css/base/` : fondations visuelles, variables, typographie et mise en page générale.
- `assets/css/components/` : composants réutilisables comme les boutons et cartes.
- `assets/css/sections/` : styles propres à chaque section ; `douleurs.css` présente le récit en blocs, `faq.css` contient ceux de l’accordéon et `contact.css` ceux du formulaire.
- `assets/js/script.js` : initialisation du site, carrousel des douleurs, accordéon de la FAQ, chargement de la configuration et gestion du formulaire.
- `assets/js/modules/` : comportements JavaScript indépendants (navigation, défilement, année du pied de page).
- `assets/img/` : logos, illustrations et photographies.

Les styles responsive sont regroupés dans `assets/css/responsive/`. Les règles de mise en page empêchent les contenus et médias de dépasser la largeur disponible, notamment sur les petits écrans comme l’iPhone SE et le Galaxy S8+.

## Déploiement

Le projet ne nécessite pas de compilation. Déployer l’ensemble des fichiers en conservant leur arborescence. Le serveur doit servir `alexia.json` comme un fichier JSON public ; il ne faut donc jamais y placer de secret, mot de passe ou clé d’API.

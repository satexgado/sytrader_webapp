# Boutik — interface web

Interface de **Boutik**, une application de gestion de boutique pensée pour le commerce de détail et de demi-gros en Afrique de l'Ouest. Elle couvre les ventes au comptoir, les dettes clients, le stock, les dépenses, les tableaux de bord et la planification du mois.
L'API (Laravel) se trouve dans le dépôt [sytrader_api](https://github.com/satexgado/sytrader_api).

**Démonstration en ligne :** [boutique.adamasidibe.com](https://boutique.adamasidibe.com). Choisissez un compte (administrateur ou vendeur). Les données sont fictives.

![Accueil de l'administrateur](docs/screenshots/02-home-admin.png)

## Aperçu

| Connexion à la démonstration | Nouvelle vente (vendeur) |
|---|---|
| ![Connexion](docs/screenshots/01-login.png) | ![Nouvelle vente](docs/screenshots/03-sale.png) |
| **Liste des commandes** | **Détail d'une commande** |
| ![Commandes](docs/screenshots/04-orders.png) | ![Commande](docs/screenshots/05-order-details.png) |
| **Articles** | **Nouvelle livraison fournisseur** |
| ![Articles](docs/screenshots/06-products.png) | ![Livraison](docs/screenshots/07-delivery.png) |
| **Dépenses** | **Planification du mois** |
| ![Dépenses](docs/screenshots/08-expenses.png) | ![Planification](docs/screenshots/09-planning.png) |
| **Tableaux de bord** | **Page d'aide** |
| ![Tableaux de bord](docs/screenshots/10-dashboard.png) | ![Aide](docs/screenshots/11-help.png) |
| **Aide sur l'écran** | **Visite guidée** |
| ![Panneau d'aide](docs/screenshots/12-help-panel.png) | ![Visite guidée](docs/screenshots/13-guided-tour.png) |

Sur téléphone :

<p>
  <img src="docs/screenshots/14-phone-home.png" alt="Accueil sur téléphone" width="260">
  &nbsp;
  <img src="docs/screenshots/15-phone-orders.png" alt="Commandes sur téléphone" width="260">
</p>

## Fonctionnalités

- **Vente rapide** : recherche d'article par nom ou code, choix du conditionnement (carton, pièce…), prix propre au client, création d'un client à la volée (nom et téléphone), services comme la livraison.
- **Commandes** : une seule liste, filtrée par état (*À valider*, *À encaisser*, *Reste à payer*, *Payée*, *Annulée*) et par période. Le bouton principal de chaque commande dépend de son état. Les paiements peuvent être partiels.
- **Clients et dettes** : relevé par client, dettes en cours, rappel des prix déjà payés.
- **Stock** : articles, livraisons fournisseurs (saisie ou import Excel avec modèle), sorties, mouvements, seuils d'alerte.
- **Finances** : caisses, dépenses, virements, deux devises (XOF, GMD).
- **Tableaux de bord** : rapports par défaut et rapports personnalisés.
- **Planification** : objectif du mois, hypothèses, résultat prévu, seuil de rentabilité, scénarios, trésorerie, suivi et bilan, achats conseillés.
- **Aide intégrée** : bulles « ? » sur les champs, panneau d'aide propre à chaque écran, page `/aide` et visite guidée selon le rôle.
- **Responsive** : utilisable sur ordinateur, tablette et téléphone. L'application peut s'installer comme PWA.

## Rôles

| Rôle | Ce qu'il voit |
|---|---|
| **Administrateur** | Tout : ventes, stock, finances, tableaux de bord, planification, utilisateurs, réglages |
| **Validateur** | Les commandes à valider puis à encaisser |
| **Émetteur (vendeur)** | La vente, **ses** commandes, les clients et les articles, sans prix de revient ni marges |

Le menu et les actions s'adaptent au rôle. Les droits sont toujours vérifiés par l'API.

## Technologies

- **Angular 9**, TypeScript, RxJS
- Bootstrap (thème d'origine) et une feuille de style propre (`src/assets/css/boutik.css`)
- Chart.js pour les graphiques, SheetJS (`xlsx`) pour l'import et l'export Excel
- Service worker Angular (PWA)
- **Node 12.22.12** obligatoire pour construire (Angular 9 ne fonctionne pas avec les versions récentes de Node)

## Installation locale

Prérequis : Node 12.22.12 (par exemple avec `nvm use 12.22.12`) et l'API qui tourne sur `http://127.0.0.1:8000` (voir [sytrader_api](https://github.com/satexgado/sytrader_api)).

```bash
git clone https://github.com/satexgado/sytrader_webapp.git boutik-webapp
cd boutik-webapp
npm install
npx ng serve            # http://localhost:4200
```

Les adresses de l'API se règlent dans `src/app/services/base/server.ts` : `dev` sert à `ng serve`, `prod` au build de production.

## Build de production

```bash
npx ng build --prod --output-path=dist/demo-lws
```

Copiez le contenu de `dist/demo-lws` sur l'hébergement. Le serveur doit renvoyer toutes les routes vers `index.html` (réécriture d'URL d'une application monopage) et ne pas mettre `index.html` en cache.

## Structure

```
src/app/
  components/       écrans (ventes, stock, finances, planification, aide…)
  services/         accès à l'API, aide et visite guidée (services/shared)
  shared-module/    composants partagés : confirmation, aide « ? », panneau d'aide, visite guidée…
src/assets/css/boutik.css   thème de l'application
```

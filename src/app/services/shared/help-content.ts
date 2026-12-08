/**
 * Textes d'aide de la boutique, en un seul endroit : aide de chaque écran (panneau « Aide » de l'en-tête), guide par
 * rôle et lexique (page /aide), étapes de la visite guidée. Rôles : 1 administrateur, 2 validateur, 3 émetteur.
 */

export interface ScreenHelp {
  /** Début de l'adresse de l'écran ; la plus longue qui correspond l'emporte. '/' ne vaut que pour l'accueil. */
  path: string;
  title: string;
  /** À quoi sert l'écran, en une ou deux phrases. */
  what: string;
  /** Tâches fréquentes, dans l'ordre où on les fait. */
  tasks: string[];
}

export interface RoleGuide {
  role: number;
  name: string;
  intro: string;
  sections: { title: string; steps: string[] }[];
}

export interface TourStep {
  /** Page à ouvrir pour l'étape (sans paramètres) ; absente : la page reste celle de l'étape précédente. */
  route?: string;
  queryParams?: any;
  /** Élément à montrer ; s'il n'est pas visible (menu replié sur téléphone), l'étape s'affiche au centre. */
  target?: string;
  title: string;
  text: string;
}

export const SCREEN_HELP: ScreenHelp[] = [
  {
    path: '/', title: 'Accueil',
    what: 'La journée en un coup d\'œil : ce qui attend une action, les ventes récentes et, pour l\'administrateur, l\'objectif du mois.',
    tasks: [
      'Ouvrir les commandes à valider depuis le bouton de l\'accueil ou la cloche.',
      'Commencer une vente avec « Nouvelle vente ».',
      'Suivre l\'objectif du mois et la liste « À faire » (administrateur).',
    ],
  },
  {
    path: '/sales/create', title: 'Nouvelle vente',
    what: 'Enregistrer la commande d\'un client. Elle part « À valider » ; le stock est retiré dès l\'enregistrement.',
    tasks: [
      'Choisir le client, ou le créer avec son nom et son téléphone s\'il n\'est pas dans la liste.',
      'Chercher un article par son nom ou son code, puis toucher sa tuile pour l\'ajouter au panier.',
      'Dans le panier, choisir le conditionnement (carton, demi-carton, pièce) et la quantité.',
      'Ajouter une remise si besoin, puis « Enregistrer la commande ».',
    ],
  },
  {
    path: '/sales/edit', title: 'Modifier une commande',
    what: 'Changer les articles, les quantités ou la remise d\'une commande qui n\'est pas encore validée.',
    tasks: ['Corriger le panier, puis enregistrer. L\'auteur de la vente reste le même.'],
  },
  {
    path: '/sales/order/details', title: 'Fiche commande',
    what: 'Tout sur une commande : articles, paiements, état. Le bouton principal propose l\'étape suivante.',
    tasks: [
      '« Valider » une commande à valider : elle passe « À encaisser ».',
      '« Encaisser » : enregistrer un paiement, complet ou partiel. Un paiement partiel laisse un reste à payer.',
      '« Remettre au client » : la commande sort ; si elle n\'est pas payée, le reste devient une dette.',
      'Menu « Actions » : imprimer le ticket ou la facture, annuler la commande (le stock revient en rayon, c\'est définitif).',
    ],
  },
  {
    path: '/sales/order', title: 'Commandes',
    what: 'La liste des commandes que votre rôle peut voir : l\'émetteur voit ses ventes, le validateur ce qu\'il reste à traiter.',
    tasks: [
      '« État » : cocher un ou plusieurs états (À valider, À encaisser, Reste à payer, Payée, Annulée).',
      '« Période » : aujourd\'hui, 7 derniers jours, ce mois, ou deux dates.',
      'Retirer un filtre avec la croix de son étiquette, ou « Tout effacer ».',
      'Ouvrir une commande pour la valider ou l\'encaisser.',
    ],
  },
  {
    path: '/sales/customer', title: 'Clients',
    what: 'Les clients de la boutique, avec leurs commandes et leurs dettes.',
    tasks: [
      'Chercher un client par son nom ou son téléphone.',
      'Ouvrir sa fiche pour voir ses achats et ce qu\'il doit.',
      'Ajouter un client (le nom et le téléphone suffisent).',
    ],
  },
  {
    path: '/sales/debt', title: 'Dettes',
    what: 'Les commandes remises ou validées qui ne sont pas entièrement payées.',
    tasks: [
      'Encaisser une dette depuis sa ligne ou depuis la fiche commande.',
      'Encaisser plusieurs dettes d\'un client en une fois.',
      'Exporter la liste pour la relance.',
    ],
  },
  {
    path: '/stock/product/details', title: 'Fiche article',
    what: 'Les prix, le stock, les ventes et les mouvements d\'un article.',
    tasks: ['Vérifier le prix de revient et la marge.', 'Retrouver les ventes et les entrées de l\'article.'],
  },
  {
    path: '/stock/product', title: 'Articles',
    what: 'Le catalogue : prix par conditionnement, stock à l\'entrepôt (cartons) et au magasin (pièces).',
    tasks: [
      'Ajouter un article, ou importer un fichier Excel.',
      'Modifier les prix : la marge et la rentabilité se recalculent.',
      'Masquer un article qui a déjà des ventes plutôt que le supprimer ; il reste dans l\'historique.',
    ],
  },
  {
    path: '/stock/inventory', title: 'Inventaires',
    what: 'Le stock de chaque article et sa valeur, à comparer avec le comptage réel.',
    tasks: ['Trier pour repérer les articles sous leur seuil d\'alerte.', 'Exporter l\'inventaire.'],
  },
  {
    path: '/stock/masquer', title: 'Articles masqués',
    what: 'Les articles retirés de la vente. Ils gardent leurs ventes passées.',
    tasks: ['« Afficher de nouveau » remet un article en vente.'],
  },
  {
    path: '/stock/entrance', title: 'Entrées de stock',
    what: 'Ce qui arrive en stock : livraisons fournisseur et réapprovisionnements.',
    tasks: [
      '« Livraison fournisseur » : plusieurs articles en une fois, avec quantité et prix d\'achat.',
      'Importer un fichier Excel : télécharger d\'abord le fichier modèle pour avoir les bonnes colonnes.',
      'Frais généraux : transport et manutention en % du prix d\'achat (0 si aucun). Ils entrent dans le prix de revient.',
    ],
  },
  {
    path: '/stock/movement', title: 'Sorties de stock',
    what: 'Ce qui sort du stock sans être vendu : articles abîmés, transfert vers un magasin.',
    tasks: ['Déclarer une sortie en indiquant l\'article, la quantité et la raison.'],
  },
  {
    path: '/stock/supplier', title: 'Fournisseurs',
    what: 'Les fournisseurs et leur délai de livraison, utilisé par la planification pour dire quand commander.',
    tasks: ['Ajouter un fournisseur.', 'Indiquer son délai de livraison en jours.'],
  },
  {
    path: '/finance/expense', title: 'Dépenses',
    what: 'L\'argent qui sort des caisses : loyer, salaires, transport… et les transferts entre caisses.',
    tasks: [
      '« Ajouter une dépense » : catégorie, date à laquelle l\'argent est sorti, caisse débitée, montant.',
      '« Transfert entre caisses » : déplacer de l\'argent d\'une caisse à une autre, même dans une autre devise.',
      'La caisse débitée doit contenir assez d\'argent, sinon la dépense est refusée.',
    ],
  },
  {
    path: '/finance/cashflow', title: 'Trésorerie',
    what: 'Ce que contient chaque caisse : encaissements moins dépenses, par devise.',
    tasks: ['Vérifier le solde d\'une caisse avant une dépense.', 'Créer une caisse pour suivre un tiroir ou un compte à part.'],
  },
  {
    path: '/dashboard', title: 'Tableaux de bord',
    what: 'Les ventes, marges et dépenses dans le temps, en graphiques.',
    tasks: ['Choisir la période et comparer.', 'Enregistrer une vue utile pour la retrouver.'],
  },
  {
    path: '/planning', title: 'Planification',
    what: 'Fixer un objectif, voir ce qu\'il demande en ventes, en stock et en trésorerie, puis suivre le réel.',
    tasks: [
      'Saisir l\'objectif du mois et simuler.',
      'Voir les articles à commander et l\'argent immobilisé en stock.',
      'Comparer le prévu et le réel en fin de période.',
    ],
  },
  {
    path: '/utilisateur', title: 'Utilisateurs',
    what: 'Les comptes du personnel et leur rôle : administrateur, validateur, émetteur.',
    tasks: ['Créer un compte.', 'Suspendre un compte ou réinitialiser son mot de passe.'],
  },
  {
    path: '/config', title: 'Réglages',
    what: 'Les listes de base : devises et taux, catégories, pays, villes, magasins, types de dépenses.',
    tasks: ['Mettre à jour le taux d\'une devise.', 'Ajouter une catégorie d\'articles ou un type de dépense.'],
  },
  {
    path: '/account/profile', title: 'Mon profil',
    what: 'Vos informations et votre mot de passe.',
    tasks: ['Changer votre mot de passe.', 'Mettre à jour votre téléphone.'],
  },
  {
    path: '/aide', title: 'Aide',
    what: 'Le guide de votre rôle et le sens des mots de la boutique.',
    tasks: ['Relancer la visite guidée.', 'Chercher un mot dans le lexique.'],
  },
];

/** Aide de l'écran ouvert : la plus longue adresse qui correspond. */
export function helpFor(url: string): ScreenHelp | null {
  const path = (url || '/').split('?')[0].split('#')[0];
  let best: ScreenHelp | null = null;
  SCREEN_HELP.forEach((entry) => {
    const matches = entry.path === '/' ? path === '/' : (path === entry.path || path.startsWith(entry.path + '/'));
    if (matches && (!best || entry.path.length > best.path.length)) {
      best = entry;
    }
  });
  // Anciennes listes de commandes : même écran que « Commandes ».
  if (!best && /^\/sales\/(history|pending|canceled)/.test(path)) {
    best = SCREEN_HELP.find((entry) => entry.path === '/sales/order');
  }

  return best;
}

export const ROLE_GUIDES: RoleGuide[] = [
  {
    role: 3, name: 'Émetteur (vendeur au comptoir)',
    intro: 'Vous enregistrez les ventes. Un validateur les vérifie, puis les encaisse.',
    sections: [
      {
        title: 'Enregistrer une vente', steps: [
          'Menu « Nouvelle vente ».',
          'Choisissez le client. Absent de la liste : « Nouveau client », avec son nom et son téléphone.',
          'Cherchez l\'article par son nom ou son code et touchez sa tuile. Le prix affiché est celui du carton.',
          'Dans le panier, choisissez le conditionnement et la quantité.',
          '« Enregistrer la commande » : elle part « À valider ». Vous pouvez imprimer le ticket.',
        ],
      },
      {
        title: 'Retrouver ses ventes', steps: [
          'Menu « Commandes » : toutes vos ventes, quel que soit leur état.',
          'Filtrez par état ou par période pour retrouver une vente.',
        ],
      },
    ],
  },
  {
    role: 2, name: 'Validateur',
    intro: 'Vous vérifiez les ventes, encaissez et remettez la marchandise au client.',
    sections: [
      {
        title: 'Traiter une commande', steps: [
          'La cloche compte les commandes à valider ; un clic ouvre la liste.',
          'Ouvrez la commande et vérifiez les articles.',
          '« Valider » : la commande passe « À encaisser ».',
          '« Encaisser » : saisissez le montant reçu et la caisse. Un montant plus petit laisse un reste à payer.',
          '« Remettre au client » : si la commande n\'est pas payée, le reste devient une dette.',
        ],
      },
      {
        title: 'Suivre les dettes', steps: [
          'Filtrez les commandes sur « Reste à payer ».',
          'Encaissez depuis la fiche commande quand le client paie.',
        ],
      },
    ],
  },
  {
    role: 1, name: 'Administrateur',
    intro: 'Vous avez accès à tout : ventes, stock, finances, planification et comptes du personnel.',
    sections: [
      {
        title: 'Chaque jour', steps: [
          'Accueil : la liste « À faire » et les commandes à valider.',
          'Dettes : relancer et encaisser.',
          'Dépenses : enregistrer chaque sortie d\'argent le jour où elle a lieu.',
        ],
      },
      {
        title: 'Le stock', steps: [
          'Entrées : saisir une livraison fournisseur, ou importer le fichier Excel à partir du modèle.',
          'Articles : prix par conditionnement ; la marge et la rentabilité se calculent seules.',
          'Inventaires : comparer le stock affiché au comptage réel.',
        ],
      },
      {
        title: 'Piloter', steps: [
          'Planification : objectif du mois, articles à commander, trésorerie prévue.',
          'Tableaux de bord : ventes, marges et dépenses dans le temps.',
          'Utilisateurs : créer les comptes et choisir leur rôle.',
        ],
      },
    ],
  },
];

export const STATUS_WORDS: { name: string; text: string }[] = [
  { name: 'À valider', text: 'La vente est enregistrée et le stock retiré ; un validateur doit la vérifier.' },
  { name: 'À encaisser', text: 'La commande est validée ; le paiement reste à enregistrer.' },
  { name: 'Reste à payer', text: 'Une partie seulement est payée, ou la marchandise est partie sans paiement : c\'est une dette.' },
  { name: 'Payée', text: 'Tout est réglé.' },
  { name: 'Annulée', text: 'La commande n\'existe plus ; le stock est revenu en rayon.' },
];

export const GLOSSARY: { term: string; text: string }[] = [
  { term: 'Colisage', text: 'Nombre de pièces dans un carton. Il sert à passer des cartons aux pièces et à calculer le prix d\'un carton.' },
  { term: 'Demi-carton', text: 'Moitié d\'un carton, vendue à son propre prix. Le réglage « Stock 1/2 carton » dit si elle se prend à l\'entrepôt ou au magasin.' },
  { term: 'Entrepôt et magasin', text: 'L\'entrepôt compte le stock en cartons (« cts ») ; le magasin, en pièces (« pcs »).' },
  { term: 'Produit parent', text: 'Article sous lequel celui-ci est rangé au magasin : un transfert vers le magasin ajoute la quantité au stock du parent. Laissez vide pour un article vendu sous son propre nom.' },
  { term: 'Prix d\'achat', text: 'Ce que le fournisseur facture pour une pièce, dans la devise d\'achat.' },
  { term: 'Frais généraux', text: 'Transport, manutention, douane… en pourcentage du prix d\'achat. 0 s\'il n\'y en a pas.' },
  { term: 'Prix de revient', text: 'Ce qu\'une pièce coûte vraiment : prix d\'achat plus frais généraux. Après chaque livraison, il devient la moyenne de l\'ancien stock et du nouveau.' },
  { term: 'Coût de revient', text: 'Le prix de revient d\'une pièce, converti dans les devises de vente pour comparer avec les prix.' },
  { term: 'Marge', text: 'Prix de vente moins prix de revient.' },
  { term: 'Rentabilité', text: 'Marge divisée par le prix de revient, en %. 25 % : chaque franc investi rapporte 25 centimes.' },
  { term: 'Taux de marge', text: 'Marge divisée par le prix de vente, en %.' },
  { term: 'Seuil d\'alerte', text: 'Stock en dessous duquel l\'article est signalé « à commander ».' },
  { term: 'Caisse générale et caisses créées', text: 'La caisse générale d\'une devise reçoit l\'argent par défaut. Une caisse créée (Trésorerie) suit à part un tiroir, un compte mobile ou une banque.' },
];

/** Visite guidée par rôle : 4 à 6 étapes, sur des éléments toujours présents. */
export const TOURS: { [role: number]: TourStep[] } = {
  3: [
    { route: '/', target: '.bk-side [data-tour="Nouvelle vente"]', title: 'Nouvelle vente', text: 'Toutes vos ventes commencent ici.' },
    { route: '/sales/create', target: 'app-customer-picker', title: 'Choisir le client', text: 'Cherchez le client par son nom ou son téléphone. Absent de la liste ? Créez-le avec son nom et son téléphone.' },
    { target: 'app-sale-products', title: 'Ajouter les articles', text: 'Tapez le nom ou le code, puis touchez la tuile de l\'article. Le prix affiché est celui du carton pour ce client.' },
    { target: '.sale-cart', title: 'Panier et enregistrement', text: 'Choisissez le conditionnement et la quantité, puis « Enregistrer la commande » : elle part « À valider ».' },
    { route: '/', target: '.bk-side [data-tour="Commandes"]', title: 'Retrouver ses ventes', text: '« Commandes » liste toutes vos ventes. Le bouton « Aide » en haut explique chaque écran.' },
  ],
  2: [
    { route: '/', target: '.header .notification_dropdown', title: 'Les commandes à valider', text: 'La cloche compte les ventes qui attendent votre vérification. Un clic ouvre la liste.' },
    { route: '/sales/order', queryParams: { status: '18,23' }, target: '.bk-filterbar', title: 'Filtrer la liste', text: '« État » et « Période » réduisent la liste ; chaque filtre s\'affiche en étiquette qu\'on retire d\'un clic.' },
    { target: '.bk-filterbar-total', title: 'Ouvrir une commande', text: 'Touchez une commande de la liste pour ouvrir sa fiche.' },
    { title: 'Valider puis encaisser', text: 'Sur la fiche, le bouton principal propose l\'étape suivante : « Valider », puis « Encaisser » (montant et caisse).' },
    { target: '.header [data-tour="help"]', title: 'Remettre au client, et l\'aide', text: '« Remettre au client » termine la commande ; non payée, elle devient une dette. Le bouton « Aide » explique chaque écran.' },
  ],
  1: [
    { route: '/', target: 'section[aria-labelledby="home-todo"]', title: 'Accueil et « À faire »', text: 'Ce qui demande une action aujourd\'hui : commandes à valider, stock à commander, dettes.' },
    { target: '.bk-side [data-tour="Nouvelle vente"]', title: 'Nouvelle vente', text: 'Enregistrer une vente au comptoir, comme un émetteur.' },
    { target: '.bk-side [data-tour="Clients et dettes"]', title: 'Dettes', text: 'Sous « Clients et dettes » : les commandes pas entièrement payées, à relancer et encaisser.' },
    { target: '.bk-side [data-tour="Entrées et sorties"]', title: 'Entrées de stock', text: 'Saisir une livraison fournisseur sur plusieurs articles, ou importer le fichier Excel.' },
    { target: '.bk-side [data-tour="Finances"]', title: 'Dépenses', text: 'Chaque sortie d\'argent, et les transferts entre caisses.' },
    { target: '.bk-side [data-tour="Planification"]', title: 'Planification', text: 'Fixer l\'objectif du mois et voir ce qu\'il demande en stock et en trésorerie. L\'« Aide » du menu relance cette visite.' },
  ],
};

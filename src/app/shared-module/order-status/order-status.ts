/**
 * États d'une commande : un seul vocabulaire pour toute l'application (listes, fiches, accueil, historique d'article).
 *  18 À valider     vente enregistrée, en attente de validation ;
 *  23 À encaisser   validée, ni payée ni remise au client ;
 *  21 Reste à payer remise au client, payée en partie ou vendue à crédit ;
 *  19 Payée ; 20 Annulée.
 * « tone » est la variante de couleur partagée par « bk-badge » (is-…) et la fiche (summary-card).
 */
export type OrderTone = 'warn' | 'info' | 'bad' | 'ok' | 'mute';

export const ORDER_STATUS = { TO_VALIDATE: 18, PAID: 19, CANCELLED: 20, DEBT: 21, VALIDATED: 23 };

export const ORDER_STATUSES: { [status: number]: { text: string, tone: OrderTone } } = {
  18: { text: 'À valider', tone: 'warn' },
  23: { text: 'À encaisser', tone: 'info' },
  21: { text: 'Reste à payer', tone: 'bad' },
  19: { text: 'Payée', tone: 'ok' },
  20: { text: 'Annulée', tone: 'mute' },
};

/** Ordre d'affichage des états (filtres, légendes). */
export const ORDER_STATUS_ORDER = [18, 23, 21, 19, 20];

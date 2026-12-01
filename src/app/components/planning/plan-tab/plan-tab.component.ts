import { Component, EventEmitter, Input, Output } from '@angular/core';
import { EXPENSE_NATURES, Figures, PlanData, Proposals } from '../planning.models';

interface Field {
  key: string;
  label: string;
  unit: string;
  help: string;
  /** Pas du champ numérique. */
  step: number;
  /** Décimales affichées dans la valeur de l'historique. */
  digits: number;
}

/** « Mon plan » : objectif, hypothèses, dépenses prévues, résultat attendu et objectifs des vendeurs. */
@Component({
  selector: 'app-plan-tab',
  templateUrl: './plan-tab.component.html',
})
export class PlanTabComponent {
  @Input() draft: PlanData;
  @Input() figures: Figures;
  @Input() proposals: Proposals;
  @Input() currency = 'XOF';
  @Input() readonly = false;
  /** Nom des articles qui ont un objectif (identifiant → nom). */
  @Input() names: { [id: number]: string } = {};
  @Output() changed = new EventEmitter<void>();

  readonly natures = EXPENSE_NATURES;

  /** Liste fixe : une liste recréée à chaque affichage relancerait les champs de saisie sans fin. */
  readonly fields: Field[] = [
    { key: 'sales_count', label: 'Nombre de ventes du mois', unit: '', step: 1, digits: 0, help: 'Chaque commande payée, impayée ou validée est une vente.' },
    // Unité vide : la devise du plan.
    { key: 'basket', label: 'Panier moyen', unit: null, step: 1, digits: 0, help: "Montant moyen d'une vente." },
    { key: 'margin_rate', label: 'Taux de marge (%)', unit: '%', step: 0.1, digits: 1, help: 'Marge ÷ prix de vente : sur 100 vendus, ce qui reste après le coût des articles.' },
    { key: 'variable_rate', label: 'Dépenses variables (% des ventes)', unit: '%', step: 0.1, digits: 1, help: 'Transport, emballages… : elles suivent les ventes.' },
    { key: 'opening_days', label: "Jours d'ouverture", unit: 'jours', step: 1, digits: 0, help: 'Sert à répartir les ventes à faire sur chaque jour.' },
    { key: 'collection_rate', label: 'Part des ventes encaissée dans le mois (%)', unit: '%', step: 1, digits: 1, help: 'Le reste est vendu à crédit et rentre plus tard.' },
    { key: 'recovered_debts', label: 'Anciennes dettes encaissées', unit: null, step: 1, digits: 0, help: 'Argent attendu de ventes des mois passés.' },
  ];

  /** Valeur proposée d'après l'historique pour un champ (null : pas d'historique). */
  proposed(key: string): number | null {
    return this.proposals.available ? this.proposals[key] : null;
  }

  take(key: string): void {
    this.draft.hypotheses[key] = this.proposals[key];
    this.changed.emit();
  }

  /** Le plan proposé revient pour tous les champs, les dépenses et les parts des vendeurs. */
  takeAll(): void {
    this.fields.forEach((field) => {
      if (this.proposals[field.key] !== null && this.proposals[field.key] !== undefined) {
        this.draft.hypotheses[field.key] = this.proposals[field.key];
      }
    });
    this.draft.expenses = JSON.parse(JSON.stringify(this.proposals.expenses));
    this.draft.sellers = this.proposals.sellers.map((seller) => ({ id: seller.id, share: seller.share }));
    this.changed.emit();
  }

  addExpense(): void {
    this.draft.expenses.push({ category_id: null, name: '', nature: 'exceptional', amount: 0 });
    this.changed.emit();
  }

  removeExpense(index: number): void {
    this.draft.expenses.splice(index, 1);
    this.changed.emit();
  }

  productName(id: number): string {
    return this.names[id] || 'Article n° ' + id;
  }

  removeTarget(index: number): void {
    this.draft.product_targets.splice(index, 1);
    this.changed.emit();
  }

  addPromotion(): void {
    this.draft.promotions.push({ name: '', from: null, to: null, budget: 0 });
    this.changed.emit();
  }

  removePromotion(index: number): void {
    this.draft.promotions.splice(index, 1);
    this.changed.emit();
  }

  get promotionTotal(): number {
    return this.draft.promotions.reduce((sum, promotion) => sum + (+promotion.budget || 0), 0);
  }

  natureLabel(nature: string): string {
    const found = this.natures.find((item) => item.value === nature);

    return found ? found.label : nature;
  }

  get shareTotal(): number {
    return this.draft.sellers.reduce((sum, seller) => sum + (+seller.share || 0), 0);
  }

  sellerName(index: number): string {
    const target = this.figures.seller_targets[index];

    return target ? target.name : '';
  }

  sellerAmount(index: number): number | null {
    const target = this.figures.seller_targets[index];

    return target ? target.amount : null;
  }
}

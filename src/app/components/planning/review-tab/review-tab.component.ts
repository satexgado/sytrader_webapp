import { Component, EventEmitter, Input, OnChanges, OnDestroy, Output, SimpleChanges } from '@angular/core';
import { Subscription } from 'rxjs';
import { Follow } from '../planning.models';
import { PlanningService } from '../planning.service';

/** Une ligne du tableau « prévu et réalisé ». */
interface Row {
  label: string;
  planned: number;
  actual: number;
  digits: number;
  /** high : plus que prévu est une bonne nouvelle ; low : une mauvaise ; null : pas de jugement. */
  better: 'high' | 'low' | null;
  unit: string;
}

/** « Suivi et bilan » : le réalisé face au prévu, le rythme à tenir, puis le bilan de fin de mois et sa clôture. */
@Component({
  selector: 'app-review-tab',
  templateUrl: './review-tab.component.html',
})
export class ReviewTabComponent implements OnChanges, OnDestroy {
  @Input() month: string;
  @Input() currencyId: number;
  @Input() currency = 'XOF';
  /** Augmente quand le plan enregistré change : le suivi se relit. */
  @Input() loaded = 0;
  /** Le plan affiché a des modifications non enregistrées. */
  @Input() dirty = false;
  /** Le mois vient d'être clôturé ou rouvert. */
  @Output() reload = new EventEmitter<void>();
  /** Préparer le mois suivant. */
  @Output() next = new EventEmitter<void>();

  follow: Follow | null = null;
  /** Date de clôture écrite en français. */
  closedOn = '';
  rows: Row[] = [];
  loading = true;
  saving = false;
  pageLoad = { loadError: false, retry: () => this.load() };
  /** Notes en cours de saisie. */
  notes = { why: '', corrections: '' };

  private request: Subscription;

  constructor(private service: PlanningService) { }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes.loaded || changes.month || changes.currencyId) {
      this.load();
    }
  }

  ngOnDestroy(): void {
    if (this.request) {
      this.request.unsubscribe();
    }
  }

  load(): void {
    this.loading = true;
    this.pageLoad.loadError = false;

    if (this.request) {
      this.request.unsubscribe();
    }

    this.request = this.service.follow(this.month, this.currencyId).subscribe(
      (follow) => {
        this.show(follow);
        this.loading = false;
      },
      () => {
        this.loading = false;
        this.pageLoad.loadError = true;
      }
    );
  }

  /** Des listes calculées une fois par réponse : recréées à chaque affichage, elles relanceraient les champs de saisie. */
  private show(follow: Follow): void {
    const planned = follow.planned;
    const actual = follow.actual;

    this.follow = follow;
    this.closedOn = follow.closed_at
      ? new Date(follow.closed_at + 'T12:00:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })
      : '';
    this.notes = { why: follow.review.why, corrections: follow.review.corrections };
    this.rows = [
      { label: 'Nombre de ventes', planned: planned.sales_count, actual: actual.sales_count, digits: 0, better: 'high', unit: '' },
      { label: 'Panier moyen', planned: planned.basket, actual: actual.basket, digits: 0, better: 'high', unit: this.currency },
      { label: 'Chiffre d\'affaires', planned: planned.revenue, actual: actual.revenue, digits: 0, better: 'high', unit: this.currency },
      { label: 'Taux de marge', planned: planned.margin_rate, actual: actual.margin_rate === null ? 0 : actual.margin_rate, digits: 1, better: 'high', unit: '%' },
      { label: 'Dépenses variables', planned: planned.variable_costs, actual: actual.variable_costs, digits: 0, better: 'low', unit: this.currency },
      { label: 'Dépenses fixes', planned: planned.fixed, actual: actual.fixed, digits: 0, better: 'low', unit: this.currency },
      { label: 'Publicité et promotion', planned: planned.marketing, actual: actual.marketing, digits: 0, better: 'low', unit: this.currency },
      { label: 'Dépenses exceptionnelles', planned: planned.exceptional, actual: actual.exceptional, digits: 0, better: 'low', unit: this.currency },
      { label: 'Résultat avant impôts', planned: planned.result, actual: actual.result, digits: 0, better: 'high', unit: this.currency },
      { label: 'Argent encaissé', planned: planned.cash_in, actual: actual.cash_in, digits: 0, better: 'high', unit: this.currency },
      { label: 'Argent sorti', planned: planned.cash_out, actual: actual.cash_out, digits: 0, better: 'low', unit: this.currency },
    ];
  }

  /** Écart du réalisé sur le prévu. */
  gap(row: Row): number {
    return row.actual - row.planned;
  }

  /** ok : dans le bon sens ; bad : dans le mauvais ; '' : égal ou sans jugement. */
  verdict(row: Row): string {
    const gap = this.gap(row);

    if (!row.better || Math.abs(gap) < 0.5 / Math.pow(10, row.digits)) {
      return '';
    }

    return (gap > 0) === (row.better === 'high') ? 'is-ok' : 'is-bad';
  }

  /** Part de l'objectif réalisée, bornée à 100 pour la barre. */
  get reachedPercent(): number {
    if (!this.follow || !this.follow.objective) {
      return 0;
    }

    return Math.min(100, Math.round(this.follow.actual.revenue / this.follow.objective * 100));
  }

  get expectedPercent(): number {
    return this.follow && this.follow.pace ? Math.min(100, Math.round(this.follow.pace.target_to_date / this.follow.objective * 100)) : 0;
  }

  get editable(): boolean {
    return !!this.follow && this.follow.saved && !this.follow.closed;
  }

  saveNotes(): void {
    this.run(this.service.saveReview(this.month, this.currencyId, this.notes), 'Notes enregistrées', false);
  }

  close(): void {
    if (!window.confirm('Clôturer ce mois ? Les chiffres réalisés seront figés et le plan ne pourra plus être modifié (vous pourrez le rouvrir).')) {
      return;
    }
    this.run(this.service.close(this.month, this.currencyId, this.notes), 'Mois clôturé', true);
  }

  reopen(): void {
    this.run(this.service.reopen(this.month, this.currencyId), 'Mois rouvert', true);
  }

  private run(call: any, success: string, reloadPlan: boolean): void {
    if (this.saving) {
      return;
    }

    this.saving = true;
    call.subscribe(
      (follow: Follow) => {
        this.saving = false;
        this.show(follow);
        this.service.create_notification('success', success, true, 4000);
        if (reloadPlan) {
          this.reload.emit();
        }
      },
      (error: any) => {
        this.saving = false;
        const message = error && error.error && error.error.message ? error.error.message : 'L\'opération n\'a pas pu être faite.';
        this.service.create_notification('error', message, true, 6000);
      }
    );
  }
}

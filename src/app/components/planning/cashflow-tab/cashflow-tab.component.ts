import { Component, EventEmitter, Input, OnChanges, OnDestroy, Output, SimpleChanges } from '@angular/core';
import { EMPTY, Subject, Subscription } from 'rxjs';
import { catchError, debounceTime, switchMap } from 'rxjs/operators';
import { Cashflow, PlanData } from '../planning.models';
import { PlanningService } from '../planning.service';
import { PlanLine } from '../plan-chart/plan-chart.component';

/** Trésorerie sur six mois : le réel des mois passés, le plan (ou une estimation) pour la suite. */
@Component({
  selector: 'app-cashflow-tab',
  templateUrl: './cashflow-tab.component.html',
})
export class CashflowTabComponent implements OnChanges, OnDestroy {
  @Input() draft: PlanData;
  @Input() month: string;
  @Input() currencyId: number;
  @Input() currency = 'XOF';
  /** Solde actuel des caisses de cette devise. */
  @Input() cashHint = 0;
  /** Augmente à chaque modification du brouillon. */
  @Input() version = 0;
  @Input() saved = false;
  @Input() readonly = false;
  /** Brouillon prêt à envoyer (champs vides ramenés à zéro). */
  @Input() payload: () => PlanData;
  @Output() changed = new EventEmitter<void>();

  cash: Cashflow | null = null;
  loading = true;
  /** Échec du calcul : l'écran propose de réessayer. */
  loadState = { loadError: false, retry: () => this.requests.next() };

  private requests = new Subject<void>();
  private subscription: Subscription;

  readonly typeLabels = { actual: 'Réel', plan: 'Plan', estimate: 'Estimation' };

  constructor(private service: PlanningService) {
    this.subscription = this.requests.pipe(
      debounceTime(250),
      switchMap(() => {
        this.loading = true;

        return this.service.cashflow(this.month, this.currencyId, this.payload()).pipe(catchError(() => {
          this.loadState.loadError = true;
          this.loading = false;

          return EMPTY;
        }));
      })
    ).subscribe((cash) => {
      this.show(cash);
      this.loadState.loadError = false;
      this.loading = false;
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes.version || changes.month || changes.currencyId) {
      this.requests.next();
    }
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }

  /** Calculés une fois par réponse : des listes recréées à chaque affichage redessineraient le graphique sans fin. */
  labels: string[] = [];
  lines: PlanLine[] = [];
  description = '';

  private show(cash: Cashflow): void {
    this.labels = cash.months.map((month) => month.label);
    this.lines = [
      { label: 'Prudent', color: '#b54708', values: cash.months.map((month) => month.prudent_closing) },
      { label: 'Réaliste', color: '#1d4ed8', values: cash.months.map((month) => month.closing) },
      { label: 'Optimiste', color: '#067647', values: cash.months.map((month) => month.optimistic_closing) },
    ];
    const last = cash.months[cash.months.length - 1];
    this.description = 'Trésorerie de fin de mois sur six mois, en ' + this.currency + ' : ' + Math.round(last.closing)
      + ' à la fin du dernier mois dans le scénario réaliste.';
    this.cash = cash;
  }

  useCashHint(): void {
    this.draft.opening_cash = this.cashHint;
    this.changed.emit();
  }
}

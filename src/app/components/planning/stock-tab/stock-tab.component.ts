import { Component, EventEmitter, Input, OnChanges, OnDestroy, Output, SimpleChanges } from '@angular/core';
import { EMPTY, Subject, Subscription } from 'rxjs';
import { catchError, debounceTime, switchMap } from 'rxjs/operators';
import { PlanData, StockItem, StockPlan } from '../planning.models';
import { PlanningService } from '../planning.service';

/** « Stock et achats » : quoi commander, quand et pour combien, et l'argent immobilisé dans le stock qui ne se vend plus. */
@Component({
  selector: 'app-stock-tab',
  templateUrl: './stock-tab.component.html',
})
export class StockTabComponent implements OnChanges, OnDestroy {
  @Input() draft: PlanData;
  @Input() month: string;
  @Input() currencyId: number;
  @Input() currency = 'XOF';
  /** Augmente à chaque modification du brouillon. */
  @Input() version = 0;
  @Input() readonly = false;
  /** Brouillon prêt à envoyer (champs vides ramenés à zéro). */
  @Input() payload: () => PlanData;
  @Output() changed = new EventEmitter<void>();

  stock: StockPlan | null = null;
  /** Listes calculées une fois par réponse : recréées à chaque affichage, elles relanceraient les champs de saisie. */
  toOrder: StockItem[] = [];
  idle: StockItem[] = [];
  loading = true;
  loadState = { loadError: false, retry: () => this.requests.next() };

  private requests = new Subject<void>();
  private subscription: Subscription;

  constructor(private service: PlanningService) {
    this.subscription = this.requests.pipe(
      debounceTime(300),
      switchMap(() => {
        this.loading = true;

        return this.service.stock(this.month, this.currencyId, this.payload()).pipe(catchError(() => {
          this.loadState.loadError = true;
          this.loading = false;

          return EMPTY;
        }));
      })
    ).subscribe((stock) => {
      this.stock = stock;
      this.toOrder = stock.items.filter((item) => item.status === 'order');
      this.idle = stock.items.filter((item) => item.status === 'slow' || item.status === 'overstock');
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

  /** « 12 déc. » ; « Maintenant » quand la date est passée. */
  orderBy(item: StockItem): string {
    if (item.order_now) {
      return 'Maintenant';
    }

    return item.order_by ? this.day(item.order_by) : '—';
  }

  day(iso: string): string {
    return new Date(iso + 'T12:00:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
  }

  /** Le budget d'achats du plan devient le total des commandes proposées : tout est alors retenu. */
  useOrderTotal(): void {
    this.draft.hypotheses.purchases = Math.round(this.stock.summary.order_total);
    this.changed.emit();
  }
}

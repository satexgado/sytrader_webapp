import { Component, EventEmitter, Input, OnChanges, OnDestroy, Output, SimpleChanges } from '@angular/core';
import { Subscription } from 'rxjs';
import { Article, PlanData, ProductsAnalysis } from '../planning.models';
import { PlanningService } from '../planning.service';

interface Bar {
  label: string;
  count: number;
  percent: number;
}

/** « Produits » : rotation et marge réelles, groupes d'articles, associations, jours et heures de forte activité. */
@Component({
  selector: 'app-products-tab',
  templateUrl: './products-tab.component.html',
})
export class ProductsTabComponent implements OnChanges, OnDestroy {
  @Input() draft: PlanData;
  @Input() currencyId: number;
  @Input() currency = 'XOF';
  @Input() readonly = false;
  @Output() changed = new EventEmitter<void>();
  /** Un article ajouté aux objectifs du mois (l'écran du plan en retient le nom). */
  @Output() targeted = new EventEmitter<{ id: number, name: string }>();

  analysis: ProductsAnalysis | null = null;
  loading = true;
  pageLoad = { loadError: false, retry: () => this.load() };

  /** Explication de chaque groupe, dans l'ordre d'affichage. */
  readonly groups = [
    { key: 'star', title: 'Vedettes', help: 'Se vendent beaucoup et rapportent bien : ne jamais en manquer.', tone: 'is-ok' },
    { key: 'volume', title: 'Volume', help: 'Se vendent beaucoup mais rapportent peu : ils font venir les clients, surveillez leur prix d\'achat.', tone: 'is-off' },
    { key: 'push', title: 'À pousser', help: 'Rapportent bien mais se vendent peu : à mettre en avant.', tone: 'is-warn' },
    { key: 'watch', title: 'À surveiller', help: 'Se vendent peu et rapportent peu : à promouvoir, ou à ne plus racheter.', tone: 'is-bad' },
  ];

  /** Barres calculées une fois par réponse. */
  weekdays: Bar[] = [];
  hours: Bar[] = [];

  private request: Subscription;

  constructor(private service: PlanningService) { }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes.currencyId) {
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

    this.request = this.service.products(this.currencyId).subscribe(
      (analysis) => {
        this.analysis = analysis;
        this.weekdays = this.bars(analysis.activity.weekdays);
        this.hours = this.bars(analysis.activity.hours);
        this.loading = false;
      },
      () => {
        this.loading = false;
        this.pageLoad.loadError = true;
      }
    );
  }

  private bars(values: { label: string, sales_count: number }[]): Bar[] {
    const max = Math.max(1, ...values.map((value) => value.sales_count));

    return values.map((value) => ({ label: value.label, count: value.sales_count, percent: Math.round(value.sales_count / max * 100) }));
  }

  isTargeted(id: number): boolean {
    return this.draft.product_targets.some((target) => target.id === id);
  }

  /** Objectif proposé : un mois de ventes au rythme actuel, un cinquième de plus, arrondi à la dizaine. */
  target(article: Article): void {
    if (this.isTargeted(article.id)) {
      return;
    }

    this.draft.product_targets.push({ id: article.id, quantity: Math.max(10, Math.round(article.velocity * 30 * 1.2 / 10) * 10) });
    this.targeted.emit({ id: article.id, name: article.name });
    this.changed.emit();
  }
}

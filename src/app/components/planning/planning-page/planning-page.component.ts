import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { EMPTY, Subject, Subscription } from 'rxjs';
import { catchError, debounceTime, switchMap, take } from 'rxjs/operators';
import { DemoService } from 'src/app/services/account/demo.service';
import { SearchService } from 'src/app/services/base/search.service';
import { UtilService } from 'src/app/services/config/util.service';
import { Figures, PLAN_CURRENCIES, PlanData, PlanOverview } from '../planning.models';
import { PlanningService } from '../planning.service';

/** Onglets du module. Le dernier choix est gardé dans l'adresse (?tab=). */
const TABS = [
  { key: 'plan', label: 'Mon plan' },
  { key: 'scenarios', label: 'Scénarios' },
  { key: 'cash', label: 'Trésorerie' },
  { key: 'review', label: 'Suivi et bilan' },
  { key: 'stock', label: 'Stock et achats' },
  { key: 'products', label: 'Produits' },
];

/** Planification : le plan du mois, ses scénarios, la trésorerie. Charge, simule à chaque modification et enregistre. */
@Component({
  selector: 'app-planning-page',
  templateUrl: './planning-page.component.html',
  providers: [PlanningService],
})
export class PlanningPageComponent implements OnInit, OnDestroy {
  readonly tabs = TABS;
  /** Nom des articles qui ont un objectif (leur identifiant seul ne dit rien à l'écran). */
  productNames: { [id: number]: string } = {};
  /** Fonction stable donnée aux onglets : une nouvelle à chaque affichage relancerait leurs calculs. */
  readonly payloadFn = () => this.payload();
  tab = 'plan';
  /** AAAA-MM */
  month = '';
  currency = 'XOF';
  plan: PlanOverview | null = null;
  /** Hypothèses en cours de saisie ; l'enregistré reste dans `plan`. */
  draft: PlanData | null = null;
  figures: Figures | null = null;
  /** Augmente à chaque modification : les onglets qui calculent de leur côté le relisent. */
  version = 0;
  /** Augmente à chaque chargement ou enregistrement du plan : le suivi, qui lit l'enregistré, se relit alors. */
  loaded = 0;
  loading = true;
  dirty = false;
  saving = false;
  simulationFailed = false;

  pageLoad = { loadError: false, retry: () => this.load() };

  private request: Subscription;
  private simulation: Subscription;
  private edits = new Subject<void>();

  constructor(
    private service: PlanningService,
    private utilService: UtilService,
    private searchService: SearchService,
    private route: ActivatedRoute,
    private router: Router,
    // Marque la page en démonstration : le bouton d'enregistrement y est masqué.
    demo: DemoService
  ) { }

  ngOnInit(): void {
    this.service.setPageTitle('Planification');
    this.searchService.show = false;

    const query = this.route.snapshot.queryParamMap;
    const today = new Date();
    this.month = /^\d{4}-(0[1-9]|1[0-2])$/.test(query.get('month') || '')
      ? query.get('month')
      : today.getFullYear() + '-' + ('0' + (today.getMonth() + 1)).slice(-2);
    this.tab = TABS.some((tab) => tab.key === query.get('tab')) ? query.get('tab') : 'plan';

    // Recalcule les chiffres peu après la dernière modification ; une réponse tardive n'écrase pas la dernière.
    this.simulation = this.edits.pipe(
      debounceTime(250),
      switchMap(() => this.service.simulate(this.payload()).pipe(catchError(() => {
        this.simulationFailed = true;

        return EMPTY;
      })))
    ).subscribe((figures) => {
      this.simulationFailed = false;
      this.figures = figures;
    });

    if (query.get('currency') === 'XOF' || query.get('currency') === 'GMD') {
      this.currency = query.get('currency');
      this.load();
    } else {
      // S'ouvre sur la devise de la boutique quand elle est proposée (XOF ou GMD).
      this.utilService.defaultCurrency.pipe(take(1)).subscribe((id: number) => {
        const shop = Object.keys(PLAN_CURRENCIES).find((code) => PLAN_CURRENCIES[code] === id);
        this.currency = shop || 'XOF';
        this.load();
      });
    }
  }

  ngOnDestroy(): void {
    [this.request, this.simulation].forEach((subscription) => subscription && subscription.unsubscribe());
  }

  get currencyId(): number {
    return PLAN_CURRENCIES[this.currency];
  }

  get ready(): boolean {
    return !!this.plan && !!this.draft && !!this.figures;
  }

  load(): void {
    this.loading = true;
    this.pageLoad.loadError = false;

    if (this.request) {
      this.request.unsubscribe();
    }

    this.request = this.service.overview(this.month, this.currencyId).subscribe(
      (plan) => {
        this.apply(plan);
        this.loading = false;
      },
      () => {
        this.loading = false;
        this.pageLoad.loadError = true;
      }
    );
  }

  /** Une modification dans l'un des onglets. */
  changed(): void {
    this.dirty = true;
    this.version++;
    this.edits.next();
  }

  save(): void {
    if (!this.draft || this.saving) {
      return;
    }

    this.saving = true;
    this.service.save(this.month, this.currencyId, this.payload()).subscribe(
      (plan) => {
        this.apply(plan);
        this.saving = false;
        this.service.create_notification('success', 'Plan enregistré', true, 4000);
      },
      (error: any) => {
        this.saving = false;
        const message = error && error.error && error.error.message ? error.error.message : 'Le plan n\'a pas pu être enregistré.';
        this.service.create_notification('error', message, true, 6000);
      }
    );
  }

  shift(months: number): void {
    const [year, month] = this.month.split('-').map((part) => parseInt(part, 10));
    const target = new Date(year, month - 1 + months, 1);
    this.go(target.getFullYear() + '-' + ('0' + (target.getMonth() + 1)).slice(-2), this.currency);
  }

  changeCurrency(code: string): void {
    this.go(this.month, code);
  }

  choose(tab: string): void {
    this.tab = tab;
    this.sync();
  }

  /** Un article ajouté aux objectifs depuis l'onglet « Produits » : on retient son nom. */
  targeted(target: { id: number, name: string }): void {
    this.productNames[target.id] = target.name;
  }

  /** Le mois vient d'être clôturé ou rouvert : le plan se recharge (il devient ou cesse d'être modifiable). */
  reload(): void {
    this.dirty = false;
    this.load();
  }

  /** Les natures de dépenses viennent d'être réglées : le plan peut être proposé. */
  classified(): void {
    this.load();
  }

  private go(month: string, currency: string): void {
    if (this.dirty && !window.confirm('Abandonner les modifications non enregistrées ?')) {
      return;
    }
    this.month = month;
    this.currency = currency;
    this.load();
  }

  private apply(plan: PlanOverview): void {
    this.plan = plan;
    this.productNames = Object.assign({}, plan.product_names);
    this.draft = JSON.parse(JSON.stringify(plan.data));
    this.figures = { projection: plan.projection, scenarios: plan.scenarios, seller_targets: plan.seller_targets };
    this.dirty = false;
    this.simulationFailed = false;
    this.version++;
    this.loaded++;
    this.sync();
  }

  private sync(): void {
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { month: this.month, currency: this.currency, tab: this.tab },
      replaceUrl: true,
    });
  }

  /** Une copie du brouillon : un champ vidé vaut zéro quand il est obligatoire (il reste vide quand il est facultatif). */
  payload(): PlanData {
    const copy: PlanData = JSON.parse(JSON.stringify(this.draft));
    const number = (value: any) => (value === null || value === undefined || value === '' || isNaN(+value) ? 0 : +value);
    const optional = (value: any) => (value === null || value === undefined || value === '' || isNaN(+value) ? null : +value);

    Object.keys(copy.hypotheses).forEach((key) => {
      copy.hypotheses[key] = key === 'purchases' ? optional(copy.hypotheses[key]) : number(copy.hypotheses[key]);
    });
    copy.objective = optional(copy.objective);
    copy.opening_cash = optional(copy.opening_cash);
    copy.min_cash = optional(copy.min_cash);
    copy.expenses.forEach((line) => {
      line.amount = number(line.amount);
      line.name = (line.name || '').trim() || 'Autre dépense';
    });
    copy.sellers.forEach((seller) => seller.share = number(seller.share));
    copy.stock.delay_days = Math.round(number(copy.stock.delay_days));
    copy.stock.cover_days = Math.max(1, Math.round(number(copy.stock.cover_days)));
    copy.product_targets.forEach((target) => target.quantity = Math.max(0, Math.round(number(target.quantity))));
    copy.promotions.forEach((promotion) => {
      promotion.name = (promotion.name || '').trim() || 'Promotion';
      promotion.budget = number(promotion.budget);
      promotion.from = promotion.from || null;
      promotion.to = promotion.to || null;
    });
    ['prudent', 'optimistic'].forEach((name) => {
      Object.keys(copy.variations[name]).forEach((key) => copy.variations[name][key] = number(copy.variations[name][key]));
    });

    return copy;
  }
}

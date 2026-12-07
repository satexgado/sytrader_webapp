import { Component, OnInit } from '@angular/core';
import { BaseComponent } from 'src/app/shared-module/base.component';
import { FormBuilder } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { AccountService } from 'src/app/services/account/account.service';
import { HomeService } from 'src/app/services/base/home.service';
import { SearchService } from 'src/app/services/base/search.service';

/** Réponse de « api/home » : le serveur n'envoie que les blocs que le compte peut voir. */
interface HomeData {
  currency: { id: number, code: string };
  today: string;
  scope: 'all' | 'mine';
  new_orders: number;
  week: { from: string, sales_count: number, revenue: number };
  latest: { id: number, customer: string, status_id: number, amount: number, created_at: string }[];
  month?: {
    label: string, saved: boolean, objective: number | null, revenue: number, sales_count: number, basket: number,
    planned_sales: number, elapsed_days: number, days_in_month: number,
    pace: { remaining: number, remaining_days: number, remaining_open_days: number, per_open_day: number | null, reached: boolean } | null,
    weeks: { label: string, revenue: number, target: number | null, status: string }[],
    unpaid: { name: string, planned: number }[],
  };
  stock?: { to_order: number, order_total: number, urgent: { id: number, name: string, stock: number, cover_days: number | null } | null };
  cash?: { cashflow: number, remaining_debt: number };
}

interface TodoItem { text: string, strong?: string, link: string, action: string, warn?: boolean }

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css'],
})
export class HomeComponent extends BaseComponent implements OnInit {

  readonly currencies: { [code: string]: number } = { XOF: 5, GMD: 6 };
  /** Libellé et couleur de chaque état de commande (mêmes mots que la fiche commande). */
  readonly statuses: { [status: number]: { text: string, tone: string } } = {
    18: { text: 'En attente', tone: 'is-warn' },
    19: { text: 'Payé', tone: 'is-ok' },
    20: { text: 'Annulé', tone: 'is-mute' },
    21: { text: 'Impayé', tone: 'is-bad' },
    23: { text: 'Validée', tone: 'is-info' },
  };

  currency = 'XOF';
  data: HomeData;
  loading = false;
  todo: TodoItem[] = [];
  weekRows: { label: string, revenue: number, target: number | null, pct: number, current: boolean }[] = [];
  firstName = '';
  todayLabel = '';
  loader = {
    loadError: false,
    retry: () => this.load(),
  };

  constructor(
    public service: HomeService,
    protected formBuilder: FormBuilder,
    public routeObserver: ActivatedRoute,
    public auth: AccountService,
    private searchService: SearchService
  ) {
    super(service, '', '', routeObserver);
    this.canInitData = false;
    this.canInitPaginate = false;
    this.canSubscribeToData = false;
  }

  ngOnInit() {
    super.ngOnInit();
    this.service.setPageTitle('Accueil');
    this.searchService.show = false;

    this.accountService.profile.subscribe((profile: any) => {
      this.firstName = profile?.personne?.first_name || profile?.personne?.name || '';
    });

    this.load();
  }

  changeCurrency(code: string): void {
    this.currency = code;
    this.load();
  }

  load() {
    this.loader.loadError = false;
    this.loading = true;
    this.service.get('home?currency=' + this.currencies[this.currency]).subscribe(
      (res: any) => {
        this.data = res.data;
        this.prepare(this.data);
        this.loading = false;
      },
      () => {
        this.loading = false;
        this.loader.loadError = true;
      }
    );
  }

  /** Calculs d'affichage faits une fois par chargement (le gabarit ne lit que des champs). */
  private prepare(data: HomeData): void {
    const today = new Date(data.today + 'T12:00:00');
    this.todayLabel = today.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
    this.todayLabel = this.todayLabel.charAt(0).toUpperCase() + this.todayLabel.slice(1);

    const month = data.month;
    this.weekRows = month ? month.weeks.map((week) => ({
      label: week.label,
      revenue: week.revenue,
      target: week.target,
      pct: week.target ? Math.min(100, Math.round(week.revenue / week.target * 100)) : 0,
      current: week.status === 'current',
    })) : [];

    const todo: TodoItem[] = [];
    if (data.new_orders > 0) {
      todo.push({ strong: data.new_orders + ' commande' + (data.new_orders > 1 ? 's' : ''), text: ' en attente', link: '/sales/order', action: 'Traiter' });
    }
    if (data.stock?.urgent) {
      const days = data.stock.urgent.cover_days;
      todo.push({
        strong: data.stock.urgent.name, warn: true, link: '/planning', action: 'Commander',
        text: days === null ? ' : sous le stock minimum' : ' : ' + days + ' jour' + (days > 1 ? 's' : '') + ' de stock',
      });
    }
    if (data.stock?.to_order) {
      todo.push({
        strong: data.stock.to_order + ' article' + (data.stock.to_order > 1 ? 's' : '') + ' à commander',
        text: ' · ' + this.format(data.stock.order_total) + ' ' + data.currency.code, link: '/planning', action: 'Voir',
      });
    }
    if (month?.unpaid?.length) {
      todo.push({ strong: month.unpaid.map((item) => item.name).join(', '), text: ' : prévu ce mois, pas encore payé', link: '/finance/expense', action: 'Dépenses' });
    }
    // Seuls les comptes qui reçoivent le mois voient la liste (le vendeur a ses commandes à traiter en tuile).
    this.todo = todo;
  }

  get objectivePct(): number {
    const month = this.data?.month;

    return month && month.objective ? Math.min(100, Math.round(month.revenue / month.objective * 100)) : 0;
  }

  private format(value: number): string {
    return Math.round(value || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  }
}

import { SearchService } from 'src/app/services/base/search.service';
import { Component, OnInit } from '@angular/core';
import { BaseComponent } from 'src/app/shared-module/base.component';
import { FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { UtilService } from 'src/app/services/config/util.service';
import { OrderService } from 'src/app/services/sales/order.service';
import { ORDER_STATUSES, ORDER_STATUS_ORDER } from 'src/app/shared-module/order-status/order-status';

/** Une période toute faite : « range » donne [du, au] au format AAAA-MM-JJ. */
export interface PeriodChoice { label: string; range: () => string[]; }

@Component({
  selector: 'app-order-history',
  templateUrl: './order-history.component.html',
  styleUrls: ['./order-history.component.css']
})
export class OrderHistoryComponent extends BaseComponent implements OnInit {

  /** Les commandes à traiter : à valider ou à encaisser (filtre par défaut du validateur). */
  static readonly TO_HANDLE = '18,23';

  /** États proposés dans le menu « État », dans l'ordre d'affichage. */
  readonly statusOptions = ORDER_STATUS_ORDER.map((id) => ({ id, label: ORDER_STATUSES[id].text }));
  /** Périodes toutes faites du menu « Période » (dates calculées au clic). */
  readonly periods: PeriodChoice[] = [
    { label: "Aujourd'hui", range: () => [OrderHistoryComponent.day(0), OrderHistoryComponent.day(0)] },
    { label: '7 derniers jours', range: () => [OrderHistoryComponent.day(-6), OrderHistoryComponent.day(0)] },
    { label: 'Ce mois', range: () => { const n = new Date(); return [OrderHistoryComponent.iso(new Date(n.getFullYear(), n.getMonth(), 1)), OrderHistoryComponent.day(0)]; } },
    { label: 'Mois dernier', range: () => { const n = new Date(); return [OrderHistoryComponent.iso(new Date(n.getFullYear(), n.getMonth() - 1, 1)), OrderHistoryComponent.iso(new Date(n.getFullYear(), n.getMonth(), 0))]; } },
  ];
  /** Le menu « Période » montre les deux dates. */
  customPeriod = false;
  status = '';
  from = '';
  to = '';

  sortColumn: string;
  sortDirection: 'asc' | 'desc';
  hoveredColumn: string | null = null;

  sortByColumn(column: string, direction: 'asc' | 'desc') {
    // Get current query parameters
    const currentQueryParams = { ...this.routeObserver.snapshot.queryParams };
    
    // Determine if we're toggling the same column
    const isSameColumn = this.sortColumn === column;
    
    // Determine the new direction
    let newDirection: 'asc' | 'desc';
    
    if (isSameColumn) {
      // Toggle direction if clicking the same column
      newDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      // Use the provided direction for new columns
      newDirection = direction;
    }
    
    // Update the order parameter
    const orderValue = `${column}-${newDirection}`;
    
    // Update component state
    this.sortColumn = column;
    this.sortDirection = newDirection;
    
    // Navigate with updated query parameters
    this.router.navigate([this.localUrl], { 
      queryParams: { 
        ...currentQueryParams, 
        order: orderValue 
      },
      queryParamsHandling: 'merge'
    });
  }

  private parseSortParam(sortParam: string): void {
    const [column, direction] = sortParam.split('-');
    this.sortColumn = column;
    this.sortDirection = direction === 'desc' ? 'desc' : 'asc'; // Default to 'asc' if invalid
  }

  constructor(
    public service: OrderService,
    public searchService: SearchService,
    public utilService: UtilService,
    private formBuilder: FormBuilder,
    private router: Router,
    private routeObserver: ActivatedRoute
  ) {
    super(service, 'sales/order', '', routeObserver);

    this.purgeCacheBefore = true;
    this.forwardedQueryParams = ['status', 'from', 'to'];
  }

  ngOnInit() {
    super.ngOnInit();

    this.service.setPageTitle('Commandes');
    this.activatedRoute.queryParamMap.subscribe((param: any) => {
      // Ancienne adresse (« en attente », « annulées ») ou rôle qui a un filtre par défaut : l'adresse le montre.
      const initial = this.routeObserver.snapshot.data.status || this.defaultStatus();
      if (!param.has('status') && initial) {
        this.router.navigate(['/' + this.localUrl], { queryParams: { status: initial }, replaceUrl: true });
        return;
      }
      this.status = param.get('status') || 'all';
      this.from = param.get('from') || '';
      this.to = param.get('to') || '';
      if (param.has('order')) {
        this.parseSortParam(param.get('order'));
      } else {
        this.sortColumn = null;
        this.sortDirection = null;
      }
    });

    // UNIVERSAL SEARCH
    this.searchService.show = true;
    this.searchService.activeComponent = 'order-history';
    this.searchService.searchSubject.subscribe((searchKeyword: string) => {
      if (this.searchService.activeComponent == 'order-history') {
        // Get current query parameters
        const currentQueryParams = { ...this.routeObserver.snapshot.queryParams };
        
        if (searchKeyword == 'RESET-ORGIN-DATA') {
          // Remove search parameter and navigate
          delete currentQueryParams['search'];
          this.router.navigate([this.localUrl], { 
            queryParams: currentQueryParams,
            // queryParamsHandling: 'merge'
          });
          
        } else if (!/^ *$/.test(searchKeyword) && searchKeyword.length) {
          // Add/update search parameter and navigate
          this.router.navigate([this.localUrl], { 
            queryParams: { ...currentQueryParams, search: searchKeyword },
            queryParamsHandling: 'merge'
          });
        } else {
          // Empty search - remove search parameter if it exists
          if (currentQueryParams['search']) {
            delete currentQueryParams['search'];
            this.router.navigate([this.localUrl], { 
              queryParams: currentQueryParams
            });
          }
        }
      }
    });


  }


  /** Le validateur arrive sur les commandes à traiter ; les autres sur toutes (l'émetteur : les siennes). */
  defaultStatus(): string {
    return this.profile?.user_type_id == 2 ? OrderHistoryComponent.TO_HANDLE : '';
  }

  /** Change un filtre (état, du, au) en gardant les autres et la recherche ; revient à la première page. */
  setFilter(name: 'status' | 'from' | 'to', value: string): void {
    const queryParams = { ...this.routeObserver.snapshot.queryParams, [name]: value || null };
    if (name === 'status' && value === 'all' && !this.defaultStatus()) {
      queryParams.status = null;
    }
    this.router.navigate([this.localUrl], { queryParams });
  }

  /** États cochés (aucun : toutes les commandes). */
  get selected(): number[] {
    return this.status.split(',').map(Number).filter((id) => !!ORDER_STATUSES[id]);
  }

  isSelected(id: number): boolean {
    return this.selected.includes(id);
  }

  statusName(id: number): string {
    return ORDER_STATUSES[id]?.text || '';
  }

  /** Coche ou décoche un état ; plus rien de coché : toutes. */
  toggleStatus(id: number): void {
    const next = this.isSelected(id) ? this.selected.filter((x) => x !== id) : [...this.selected, id];
    this.setFilter('status', next.length ? ORDER_STATUS_ORDER.filter((x) => next.includes(x)).join(',') : 'all');
  }

  get toHandle(): boolean {
    return this.status === OrderHistoryComponent.TO_HANDLE;
  }

  /** Change la période (du et au ensemble) ; vide : toute la période. */
  setPeriod(from: string, to: string): void {
    const queryParams = { ...this.routeObserver.snapshot.queryParams, from: from || null, to: to || null };
    this.router.navigate([this.localUrl], { queryParams });
  }

  choosePeriod(period: PeriodChoice): void {
    const [from, to] = period.range();
    this.customPeriod = false;
    this.setPeriod(from, to);
  }

  /** Période toute faite qui correspond aux dates de l'adresse. */
  get knownPeriod(): PeriodChoice | undefined {
    return this.periods.find((p) => { const [f, t] = p.range(); return f === this.from && t === this.to; });
  }

  /** Les dates restent visibles pour une période personnalisée. */
  get showDates(): boolean {
    return this.customPeriod || ((!!this.from || !!this.to) && !this.knownPeriod);
  }

  /** Nom de la période choisie : celui d'une période toute faite, sinon les dates. */
  get periodLabel(): string {
    if (!this.from && !this.to) {
      return '';
    }
    if (this.knownPeriod) {
      return this.knownPeriod.label;
    }
    const short = (d: string) => new Date(d + 'T00:00:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
    if (this.from && this.to) {
      return this.from === this.to ? 'Le ' + short(this.from) : short(this.from) + ' → ' + short(this.to);
    }
    return this.from ? 'Depuis le ' + short(this.from) : "Jusqu'au " + short(this.to);
  }

  /** Nombre de commandes trouvées (toutes pages). */
  get total(): number {
    return Number(this.SOURCE?.data?.total) || 0;
  }

  private static iso(date: Date): string {
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  }

  private static day(offset: number): string {
    const d = new Date();
    d.setDate(d.getDate() + offset);
    return OrderHistoryComponent.iso(d);
  }

  get hasFilters(): boolean {
    return !!(this.from || this.to || this.searchKeyword || this.status !== (this.defaultStatus() || 'all'));
  }

  /** Efface période, recherche et état (retour à la vue par défaut du rôle). */
  clearFilters(): void {
    this.router.navigate([this.localUrl], { queryParams: { status: this.defaultStatus() || null } });
  }

  /** Commande à valider choisie dans la liste (fenêtre de confirmation). */
  toValidate: any = null;
  validating = false;

  get canValidate(): boolean {
    return this.profile?.user_type_id == 1 || this.profile?.user_type_id == 2;
  }

  askValidate(order: any, event: Event): void {
    event.stopPropagation();
    this.toValidate = order;
    this.service.toggleModal('#listAcceptModal');
  }

  validate(): void {
    this.validating = true;
    this.service.put(this.service.getServerUrl() + '/accept/' + this.toValidate.id).subscribe(
      (res: any) => {
        this.validating = false;
        this.service.toggleModal('#listAcceptModal');
        if (res.success) {
          this.utilService.getProducts();
          this.service.create_notification('success', 'Commande n° ' + this.toValidate.id + ' validée', true, 5000);
          this.searchService.set_notification();
          this.init();
        } else {
          this.service.notify('error', 'ERROR');
        }
      },
      (error) => {
        this.validating = false;
        this.service.toggleModal('#listAcceptModal');
        this.service.notify('error', 'serverError');
      }
    );
  }

  showOrderItemInModal(order_item: any){
    this.currentItem = order_item;
    this.service.toggleModal('#modal_order');
  }
}



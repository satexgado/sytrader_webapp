import { SearchService } from 'src/app/services/base/search.service';
import { Component, OnInit } from '@angular/core';
import { BaseComponent } from 'src/app/shared-module/base.component';
import { FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { UtilService } from 'src/app/services/config/util.service';
import { OrderService } from 'src/app/services/sales/order.service';
import { ORDER_STATUSES, ORDER_STATUS_ORDER } from 'src/app/shared-module/order-status/order-status';

/** Un choix du filtre d'état : « status » est la valeur envoyée au serveur (« all » : toutes, le serveur l'ignore). */
export interface StatusChoice { label: string; status: string; }

@Component({
  selector: 'app-order-history',
  templateUrl: './order-history.component.html',
  styleUrls: ['./order-history.component.css']
})
export class OrderHistoryComponent extends BaseComponent implements OnInit {

  /** Les commandes à traiter : à valider ou à encaisser (filtre par défaut du validateur). */
  static readonly TO_HANDLE = '18,23';

  readonly statusChoices: StatusChoice[] = [
    { label: 'Toutes', status: 'all' },
    { label: 'À traiter', status: OrderHistoryComponent.TO_HANDLE },
    ...ORDER_STATUS_ORDER.map((id) => ({ label: ORDER_STATUSES[id].text, status: String(id) })),
  ];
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



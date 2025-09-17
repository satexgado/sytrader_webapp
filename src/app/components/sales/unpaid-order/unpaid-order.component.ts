import { SearchService } from 'src/app/services/base/search.service';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { BaseComponent } from 'src/app/shared-module/base.component';
import { FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { UtilService } from 'src/app/services/config/util.service';
import { OrderService } from 'src/app/services/sales/order.service';
import readXlsxFile from 'read-excel-file';

@Component({
  selector: 'app-unpaid-order',
  templateUrl: './unpaid-order.component.html',
  styleUrls: ['./unpaid-order.component.css']
})
export class UnpaidOrderComponent extends BaseComponent implements OnInit {

  dropdownSettings: any = {};
  imported_debts: any[] = [];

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
    private routeObserver: ActivatedRoute,
    private router: Router,
    private cdRef: ChangeDetectorRef
  ) {
    super(service, 'sales/debt', '/by-status/21', routeObserver);

    this.purgeCacheBefore = true;
  }

  ngOnInit() {
    super.ngOnInit();

    this.service.setPageTitle('Factures Impayées');
    this.activatedRoute.queryParamMap.subscribe((param: any) => {
      if (param.has('order')) {
        this.parseSortParam(param.get('order'));
      } else {
        this.sortColumn = null;
        this.sortDirection = null;
      }
    });
    // CUSTOMER SELECT CONFIG
    this.dropdownSettings = this.utilService.DROPDOWN_SETTINGS;
    this.dropdownSettings.singleSelection = true;
    this.dropdownSettings.closeDropDownOnSelection = true;
    this.dropdownSettings.noDataAvailablePlaceholderText = 'Aucun elément disponible';


    // UNIVERSAL SEARCH
    this.searchService.show = true;
    this.searchService.activeComponent = 'unpaid-order';
    this.searchService.searchSubject.subscribe((searchKeyword: string) => {
      if (this.searchService.activeComponent == 'unpaid-order') {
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

  showOrderItemInModal(order_item: any){
    this.currentItem = order_item;
    this.service.toggleModal('#modal_order');
  }

  initAddForm() {
    this.destroyPreviousForms();
    this.cdRef.detectChanges();

    let today: any = this.service.today();

    this.modalTitle = 'Nouvelle dette';
    this.forms.add = this.formBuilder.group({
      name: [null, Validators.required],
      customer: [null, Validators.required],
      fixed_amount: [null, [Validators.required, Validators.min(1)]],
    });
    this.service.toggleModal('#modal__form');
  }

  whenSelectingCustomer(customer: any) {
    this.params.customer = this.utilService.findCustomer(customer.id);
    if (!this.params.customer) {
      this.service.notify('error', 'Aucun client trouvé');
      return;
    }
    this.params.currency = this.utilService.findCurrency(this.params.customer.currency_id);
    this.params.customer_id = this.params.customer.id;
    this.params.currency_id = this.params.customer.currency_id;
  }


  add() {
    const form = this.forms.add.value;

    const formValue = {
      customer_id: this.params.customer_id,
      currency_id: this.params.currency_id,
      fixed_amount: form.fixed_amount,
      final_amount: form.fixed_amount,
      is_debt: true,
      services: [{name: form.name, price: form.fixed_amount}],
    };

    this.requesting = true;

    this.service.post(this.service.getServerUrl(), formValue).subscribe(
      (res: any) => {
        if (res.success) {
          this.service.add(res.data);
          this.utilService.getProducts();
          this.utilService.getCustomers();
          this.service.toggleModal('#modal__form');
          this.service.notify('success', 'SUCCESS');
          this.requesting = false;

        } else {
          this.service.notify('error', 'ERROR');
          this.requesting = false;
        }
      },
      (error) => {
        this.service.notify('error', 'serverError');
        this.requesting = false;
      }
    );
  }

  when_closing_form_modal() {
    this.service.toggleModal('#modal__form');
    this.destroyPreviousForms();
    this.cdRef.detectChanges();
  }

   destroyPreviousForms() {
    this.forms.add = null;
    this.forms.edit = null;
    this.params = {};
  }

   // EDIT PRICES VIA EXCEL FILE
  initStockViaExcelImportForm() {
    this.modalTitle = 'Mise à jour des dettes via Excel';
    this.params.editStockViaExcelFileImport = true;
    this.service.toggleModal('#modal__excel');
  }

  compressCartUltra(cart: any[]): string {
    // Convert to array of arrays instead of objects
    const ultraCompressed = cart.map(item => [
      item.id,           // 0 - id
      item.packaging_id, // 1 - packaging_id  
      item.quantity,     // 2 - quantity
      item.total_selected_item, // 3 - total_selected_item
      item.unit_price,   // 4 - unit_price
      item.s_total       // 5 - sub_total
    ]);
    
    return JSON.stringify(ultraCompressed);
  }

  compressServiceUltra(services: any[]): string {
    // Convert to array of arrays instead of objects
    const ultraServices = services ? services.map(service => [
    service.name,      // 0 - name
    service.price      // 1 - price
    ]) : [];
    
    return JSON.stringify(ultraServices);
  }

  async editStockFromExcelFile() {
      
      const input: any = document.getElementById('debtInput');
      this.imported_debts = [];
      readXlsxFile(input.files[0]).then(async (rows: any) => {
        
        if (rows?.length) {
          //remove column label: they are first elements
          rows.splice(0, 1);
          let index = 0;
          let hasError = false;
          //format data to debt model
          for (const row of rows) {
            const currentIndexPlusOne = index + 1;
            
            if (row?.length != 4) {
              this.service.create_notification('info', 'Votre fichier ne doit contenir que 4 colonnes', true, 30000);
              break;
            }
            this.params.total_imported_file = rows.length;
  
            if (row[0]) {
              this.requesting = true;
              let customer = this.utilService.findCustomerByKeyword(row[0]);
              let currency = await this.utilService.findCurrencyByKeyword(row[2]);
              
              if(!customer) {
                this.service.create_notification('error', 'Client ' + row[0] + ' introuvable sur la ligne ' + currentIndexPlusOne, true, 30000);
                hasError = true;
                break;
              }

              if(!currency) {
                this.service.create_notification('error', 'Devise ' + row[2] + ' introuvable sur la ligne ' + currentIndexPlusOne, true, 30000);
                hasError = true;
                break;
              }

              if (!row[3] || isNaN(row[3])) {
                this.service.create_notification('error', 'Montant ' + row[3] + ' incorrect sur la ligne ' + currentIndexPlusOne, true, 10000);
                hasError = true;
                break;
              }  else if (parseFloat(row[3]) <= 0) {
                this.service.create_notification('error', 'Montant ' + row[3] + ' doit être positif sur la ligne ' + currentIndexPlusOne, true, 10000);
                hasError = true;
                break;
              }

              let amount = this.utilService.convertToAnyCurrency(currency.id, row[3], customer.currency_id);
              const debt_item: any = {
                customer_id: customer.id,
                currency_id: customer.currency_id,
                final_amount: amount,
                fixed_amount: amount,
                is_debt: true,
                services: this.compressServiceUltra([{name: row[1], price: amount}]),
              };
              this.imported_debts.push(debt_item);
            }
            index++;
          }
          //send it to API
          if (!hasError && this.imported_debts.length) {
            this.storeImportedStockToApi();          
          }  
        }
        else {
          this.service.create_notification('error', 'Fichier incorrect', true, 10000);
        }
      })
  
    }
  
    storeImportedStockToApi() {
      this.service.create_notification('info', 'Editition des dettes de  ' + this.params.total_imported_file + ' clients', true, 10000);
      const formValue = { orders: this.imported_debts };
      this.requesting = true;
  
      this.service.post(this.service.getServerUrl() + '/store/many', formValue).subscribe(
        (res: any) => {
          if (res.success) {
            this.params.total_imported_file = null;
            this.params.editStockViaExcelFileImport = false;
            this.imported_debts = [];            
            this.init();
            this.service.create_notification('success', 'Dettes modifié avec succèss', true, 6000);
            this.service.toggleModal('#modal__excel');
          } else {
            this.service.notify('error', 'ERROR');
          }
          this.requesting = false;
        },
        (error) => {
          this.service.notify('error', 'serverError');
          this.requesting = false;
        }
      );
    }

}



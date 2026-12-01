import { SearchService } from 'src/app/services/base/search.service';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { BaseComponent } from 'src/app/shared-module/base.component';
import { FormBuilder, FormGroup, Validators, FormControl } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { UtilService } from 'src/app/services/config/util.service';
import { StockExitService } from 'src/app/services/stock/stock-exit.service';
import readXlsxFile from 'read-excel-file';


@Component({
  selector: 'app-product-movement',
  templateUrl: './product-movement.component.html',
  styleUrls: ['./product-movement.component.css']
})
export class ProductMovementComponent extends BaseComponent implements OnInit {
  selected_product: any;
  imported_products: any;
  failed_jobs: any[];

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
    public service: StockExitService,
    public searchService: SearchService,
    public utilService: UtilService,
    private formBuilder: FormBuilder,
    private routeObserver: ActivatedRoute,
    private router: Router,
    private cdRef: ChangeDetectorRef
  ) {
    super(service, 'stock/movement', '', routeObserver);
  }

  ngOnInit() {
    super.ngOnInit();

    this.service.setPageTitle('Sortie du stock');

    this.activatedRoute.queryParamMap.subscribe((param: any) => {
      if (param.has('order')) {
        this.parseSortParam(param.get('order'));
      } else {
        this.sortColumn = null;
        this.sortDirection = null;
      }
    });

    // UNIVERSAL SEARCH
    this.searchService.show = true;
    this.searchService.activeComponent = 'stock-exit';
    this.searchService.searchSubject.subscribe((searchKeyword: string) => {
      if (this.searchService.activeComponent == 'stock-exit') {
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

  initAddForm() {
    this.destroyPreviousForms();
    this.cdRef.detectChanges();
    let today: any = this.service.today();
    this.params.quantiy_name = 'Nb de cartons/paq';

    this.modalTitle = 'Nouvelle sortie';
    this.forms.add = this.formBuilder.group({
      reason_id: [null, Validators.required],
      company_id: [null],
      quantity: [null, [Validators.required, Validators.min(1)]],
      exit_date: [today, Validators.required]
    });

    this.service.toggleModal('#modal__form');
  }

  whenSelectingProduct($event: any) {
    this.params.product = this.utilService.findProduct($event?.target?.value || $event);
  }

  whenSelectReason($event: any) {
    if ($event?.target?.value == 17) {
      if (this.forms?.add) {
        this.forms.add.addControl('company_id', new FormControl('', Validators.required));

      }
      else {
        this.forms.edit.addControl('company_id', new FormControl('', Validators.required));
      }
      this.params.quantiy_name = 'Nb de cartons';
      this.params.show_shop = true;
    }
    else {
      this.params.quantiy_name = 'Nb de pièces';
      if (this.forms?.add) {
        this.forms.add.removeControl('company_id');
      }
      else {
        this.forms.edit.removeControl('company_id');
      }
      this.params.show_shop = false;
    }

  }

  onSelectProduct(product: any) {
    if (product) {
      this.params.product = product;
    }
  }

  add() {
    const formValue = this.forms.add.value;

    formValue.product_id = this.params.product.id;
    if (formValue.reason_id == 17) {
      formValue.package_quantity = formValue.quantity;
      formValue.quantity = parseInt(this.params.product.article_per_package) * parseInt(formValue.quantity)
    }
    else {
      if (formValue.company_id) {
        delete formValue.company_id;
      }
    }
    //check availble stock
    if (formValue.quantity >= this.params.product.stock) {
      this.service.create_notification('info', 'Stock insuffisant. le stock disponible est de ' + this.params.product.stock + ' pièces', true, 7000);
      return false;
    }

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
      (error: any) => {
        this.service.notify('error', 'serverError');
        this.requesting = false;
      }
    );
  }

  initEditForm(item: any, index: any) {
    // destroy all previous forms
    this.destroyPreviousForms();
    this.cdRef.detectChanges();

    //set Modal Title Form
    this.modalTitle = "Modification d'une sortie";
    this.params.quantiy_name = 'Nb de cartons/paq';
    //save current item
    this.currentItem = item;
    //save current item index in array data from our service
    let quantity: number = item?.quantity;
    this.currentIndex = index;
    this.params.product = item.product;
    if (item.reason_id == 17) {
      this.params.show_shop = true;
      this.params.quantiy_name = 'Nb de cartons';
      quantity = item.package_quantity;
    }
    else {
      this.params.show_shop = false;
      this.params.quantiy_name = 'Nb de pièces';
    }

    //init our edit form
    this.forms.edit = this.formBuilder.group({
      reason_id: [item?.reason?.id, Validators.required],
      company_id: [item?.company?.id],
      quantity: [quantity, [Validators.required, Validators.min(1)]],
      exit_date: [item?.exit_date, Validators.required]
    });

    this.service.toggleModal('#modal__form');
  }

  edit() {
    let formValue = this.forms.edit.value;
    //add old quantity to keep calculations
    formValue.old_quantity = this.currentItem.quantity;
    if (formValue.reason_id == 17) {
      formValue.package_quantity = formValue.quantity;
      formValue.quantity = parseInt(this.params.product.article_per_package) * parseInt(formValue.quantity)
    }
    else {
      if (formValue.company_id) {
        delete formValue.company_id;
      }
    }

    //check availble quantity
    if (formValue.quantity >= this.params.product.stock) {
      this.service.create_notification('info', 'Stock insuffisant. le stock disponible est de ' + this.params.product.stock + ' pièces', true, 7000);
      return false;
    }

    this.requesting = true;
    this.service
      .put(this.service.getServerUrl() + '/' + this.currentItem.id, formValue)
      .subscribe(
        (res: any) => {
          if (res.success) {
            this.service.edit(res.data, this.currentIndex);

            this.service.notify('success', 'SUCCESS');
            this.service.toggleModal('#modal__form');
            this.currentItem = null;
            this.requesting = false;
            this.utilService.getProducts();
            this.utilService.getCustomers();
          } else {
            this.service.notify('error', 'ERROR');
            this.requesting = false;
          }
        },
        (error: any) => {
          this.service.notify('error', 'serverError');
          this.requesting = false;
        }
      );
  }

  // EDIT PRICES VIA EXCEL FILE
  initStockViaExcelImportForm() {
    this.destroyPreviousForms();
    this.cdRef.detectChanges();
    this.modalTitle = 'Sortie de stock via un fichier excel';
    this.params.stocktViaExcelFileImport = true;
    this.service.toggleModal('#modal__excel');
  }

  setStockFromExcelFile() {
    const input: any = document.getElementById('stockInput');
    this.imported_products = [];
    readXlsxFile(input.files[0]).then((rows: any) => {

      if (rows?.length) {
        //remove column label: they are first elements
        rows.splice(0, 1);
        this.params.total_imported_file = rows.length;

        //verift number of column allowed
        if (parseInt(rows[0]?.length) != 2) {
          this.service.create_notification('info', 'Votre fichier ne doit contenir que 2 colonnes', true, 10000);
          return false;
        };

        //format data to product model
        rows.every((row: any) => {
          if (row[0]) {
            const product_item: any = {
              name: row[0],
              package_quantity: row[1]
            };
            this.imported_products.push(product_item);
            return true;
          }
        });
        //send it to API
        this.storeImportedStockToApi();
      }
      else {
        this.service.create_notification('error', 'Fichier incorrect', true, 10000);
      }
    })

  }

  storeImportedStockToApi() {
    this.service.create_notification('info', 'Sortie de stock de ' + this.params.total_imported_file + ' articles', true, 10000);
    const formValue = { products: JSON.stringify(this.imported_products)};
    this.requesting = true;

    this.service.post(this.service.getServerUrl() + '/many', formValue).subscribe(
      (res: any) => {
        if (res.success) {
          this.params.total_imported_file = null;
          this.params.stocktViaExcelFileImport = false;
          if (res.data?.failed_jobs?.length) {
            this.params.hide_data = true;
            this.service.toggleModal('#modal__excel');
            this.failed_jobs = res.data.failed_jobs;
            this.service.create_notification('success', 'tâche effectuée avec succès. Cependant Le stock des articles suivants n\'a pas pu être affecté, car des erreurs ont été trouvées', true, 10);
            this.service.toggleModal('#modal__excel_error');
          }
          else {
            this.service.create_notification('success', 'Sortie de stock effectuée avec succèss', true, 6000);
            this.init();
          }
          this.utilService.getProducts();
          this.utilService.getCustomers();
        } else {
          this.service.notify('error', 'ERROR');
        }
        this.requesting = false;
      },
      (error: any) => {
        this.service.notify('error', 'serverError');
        this.requesting = false;
      }
    );
  }

  closeExcelErrorModal() {
    this.init();
    this.service.toggleModal('#modal__excel_error');
    this.params.hide_data = false;
  }

  private destroyPreviousForms() {
    this.forms.add = null;
    this.forms.edit = null;
    this.params.show_shop = false;
    this.params.product = null;

  }
}



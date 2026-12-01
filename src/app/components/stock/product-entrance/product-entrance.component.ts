import { SearchService } from 'src/app/services/base/search.service';
import { ChangeDetectorRef, Component, OnInit, ViewChild } from '@angular/core';
import { BaseComponent } from 'src/app/shared-module/base.component';
import { FormBuilder, FormGroup, Validators, Form } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { UtilService } from 'src/app/services/config/util.service';
import { EntranceService } from 'src/app/services/stock/entrance.service';
import readXlsxFile from 'read-excel-file';


@Component({
  selector: 'app-product-entrance',
  templateUrl: './product-entrance.component.html',
  styleUrls: ['./product-entrance.component.css']
})
export class ProductEntranceComponent extends BaseComponent implements OnInit {

  dropdownSettings: any = {};
  imported_products: any[] = [];
  @ViewChild('supplierDropdown') supplierDropdown: any;
  @ViewChild('productDropdown') productDropdown: any;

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
    public service: EntranceService,
    public searchService: SearchService,
    public utilService: UtilService,
    private formBuilder: FormBuilder,
    private routeObserver: ActivatedRoute,
    private router: Router,
    private cdRef: ChangeDetectorRef
  ) {
    super(service, 'stock/entrance', '', routeObserver);
  }

  ngOnInit() {
    super.ngOnInit();

    this.service.setPageTitle('Entrée des produits');
    this.activatedRoute.queryParamMap.subscribe((param: any) => {
      if (param.has('order')) {
        this.parseSortParam(param.get('order'));
      } else {
        this.sortColumn = null;
        this.sortDirection = null;
      }
    });
    this.params.packaging_name = 'Carton';
    // PRODUCT SELECT CONFIG
    this.dropdownSettings = this.utilService.DROPDOWN_SETTINGS;
    this.dropdownSettings.singleSelection = true;
    this.dropdownSettings.closeDropDownOnSelection = true;
    this.dropdownSettings.noDataAvailablePlaceholderText = 'Aucun elément disponible';

    // UNIVERSAL SEARCH
    this.searchService.show = true;
    this.searchService.activeComponent = 'entrance';
    this.searchService.searchSubject.subscribe((searchKeyword: string) => {
      if (this.searchService.activeComponent == 'entrance') {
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

    this.modalTitle = 'Nouvelle entrée';
    this.forms.add = this.formBuilder.group({
      buying_price: [null, Validators.required],
      package_quantity: [null, [Validators.required, Validators.min(1)]],
      additional_fees: [null, [Validators.required, Validators.min(0)]],
      entrance_date: [today, Validators.required],
    });

    this.service.toggleModal('#modal__form');
  }

  whenSelectingSupplier(supplier: any) {
    this.params.supplier_id = supplier.id;
  }

  whenSelectingProduct(product_item: any) {
    this.params.product = this.utilService.findProduct(product_item.id);
    this.params.currency = this.utilService.findCurrency(this.params.product.buying_currency_id);
    this.params.buying_price = this.params.product.buying_price
    this.setFormControlValue('add', 'buying_price', this.params.buying_price);
    //update calcul
    this.setAverageCostPrice();
  }

  whenSettingBuyingPrice($event: any) {
    this.params.average_price = 0;
    if ($event?.target?.value) {
      this.params.buying_price = $event.target.value;
      //update calcul
      this.setAverageCostPrice();
    }

  }

  whenSettingPackageQuantity($event: any) {
    this.params.average_price = 0;
    if ($event?.target?.value) {
      this.params.package_quantity = $event.target.value;
      //update calcul
      this.setAverageCostPrice();
    }
  }

  whenSettingAdditionalFees($event: any) {
    this.params.average_price = 0;
    if ($event?.target?.value) {
      this.params.additional_fees = $event.target.value;
      //update calcul
      this.setAverageCostPrice();
    }
  }

  setAverageCostPrice() {
    const everything_is_ok = this.params.additional_fees
      && this.params.product
      && this.params.package_quantity
      && this.params.additional_fees;

    if (!this.params.product.stock) {
      this.params.product.stock = 0;
    }

    if (everything_is_ok) {
      const received_quantity: number = parseInt(this.params.package_quantity) * parseInt(this.params.product.article_per_package);
      const new_stock: number = parseInt(this.params.product.stock) + received_quantity;

      this.params.average_price = 0;

      this.params.average_price =
        (
          (
            (parseFloat(this.params.product.cost_price) * parseInt(this.params.product.stock))
            + (received_quantity * parseFloat(this.params.buying_price) * (1 + (parseFloat(this.params.additional_fees) / 100)))
          )
          / new_stock
        ).toFixed(2);

    }


  }


  add() {
    const formValue = this.forms.add.value;
    formValue.supplier_id = this.params.supplier_id;
    formValue.product_id = this.params.product.id;
    formValue.article_per_package = this.params.product.article_per_package;
    formValue.total_received_quantity = parseInt(formValue.package_quantity) * parseInt(formValue.article_per_package);
    formValue.average_cost_price = this.params.average_price;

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


  // MUST ADAPT IT LIKE ADD FORM LATER 

  initEditForm(item: any, index: any) {
    // destroy all previous forms
    this.destroyPreviousForms();
    this.cdRef.detectChanges();
    //set Modal Title Form
    this.modalTitle = "Modification d'une entrée";
    //save current item
    this.currentItem = item;
    //save current item index in array data from our service
    this.currentIndex = index;
    //init our edit form
    this.forms.edit = this.formBuilder.group({
      supplier_id: [item?.supplier_id, Validators.required],
      product: [item?.product?.id, Validators.required],
      buying_price: [item?.buying_price, Validators.required],
      package_quantity: [item?.package_quantity, [Validators.required, Validators.min(1)]],
      additional_fees: [item?.additional_fees, [Validators.required, Validators.min(0)]],
      entrance_date: [item?.entrance_date, Validators.required],
    });
    this.params.product = item.product;
    this.params.package_quantity = item.package_quantity
    this.service.toggleModal('#modal__form');
  }

  edit() {
    let formValue = this.forms.edit.value;
    formValue.product_id = formValue.product.id;
    formValue.article_per_package = this.params.product.article_per_package;
    formValue.total_received_quantity = parseInt(formValue.package_quantity) * parseInt(formValue.article_per_package);
    this.requesting = true;
    this.service
      .put(this.service.getServerUrl() + '/' + this.currentItem.id, formValue)
      .subscribe(
        (res: any) => {
          if (res.success) {
            // this.service.edit(res.data, this.currentIndex);
            this.init();
            this.service.notify('success', 'SUCCESS');
            this.service.toggleModal('#modal__form');
            this.currentItem = null;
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
    this.modalTitle = 'Mise à jour du stock via Excel';
    this.params.editStockViaExcelFileImport = true;
    this.service.toggleModal('#modal__excel');
  }

  editStockFromExcelFile() {
    const input: any = document.getElementById('stockInput');
    this.imported_products = [];
    readXlsxFile(input.files[0]).then((rows: any) => {

      if (rows?.length) {
        //remove column label: they are first elements
        rows.splice(0, 1);
        //format data to product model
        rows.every((row: any) => {

          if (row?.length != 3) {
            this.service.create_notification('info', 'Votre fichier ne doit contenir que 2 colonnes', true, 10000);
            return false;
          }
          this.params.total_imported_file = rows.length;

          if (row[0]) {
            const product_item: any = {
              name: row[0],
              package_quantity: row[1],
              additional_fees: row[2]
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
    this.service.create_notification('info', 'Editition du stock de  ' + this.params.total_imported_file + ' articles', true, 10000);
    const formValue = { products: JSON.stringify(this.imported_products)};
    this.requesting = true;

    this.service.put(this.service.getServerUrl() + '/stock/many', formValue).subscribe(
      (res: any) => {
        if (res.success) {
          this.params.total_imported_file = null;
          this.params.editStockViaExcelFileImport = false;
          this.init();
          this.service.create_notification('success', 'Stock modifié avec succèss', true, 6000);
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



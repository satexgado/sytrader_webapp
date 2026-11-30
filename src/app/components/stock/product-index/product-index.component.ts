import { SearchService } from 'src/app/services/base/search.service';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { BaseComponent } from 'src/app/shared-module/base.component';
import { FormBuilder, FormGroup, Validators, Form } from '@angular/forms';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { UtilService } from 'src/app/services/config/util.service';
import { ProductService } from 'src/app/services/stock/produt.service';
import readXlsxFile from 'read-excel-file';
import { positiveNumberValidator } from 'src/app/shared-module/validator/positive-number.validator';

export class Sort {
  key: string; direction: string;
  constructor(key: string, direction:string) {
      this.key = key; this.direction = direction;
  }
}

@Component({
  selector: 'app-product-index',
  templateUrl: './product-index.component.html',
  styleUrls: ['./product-index.component.css']
})
export class ProductIndexComponent extends BaseComponent implements OnInit {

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
  
  dropdownSettings: any;
  /**
  * {@link cost_prices} prix de revient en détails en DMG et XOF
  */
  public cost_prices: any = { value: 0, in_gmd: 0, in_xof: 0 };

  /**
  * {@link pricing_type} store different pricing type depending of statements below
  */
  pricing_type: string = '';


  /**
   * {@link price_and_profit} differents prix de vente et présenation des marges
   */
  public price_and_profit: any = {
    retail_price: {
      gmd: { value: 0, margin: 0, profit_rate: 0, margin_rate: 0 },
      xof: { value: 0, margin: 0, profit_rate: 0, margin_rate: 0 }
    },
    wholesale_selling_price: {
      gmd: { value: 0, margin: 0, profit_rate: 0, margin_rate: 0 },
      xof: { value: 0, margin: 0, profit_rate: 0, margin_rate: 0 }
    },
    wholesale_half_selling_price: {
      gmd: { value: 0, margin: 0, profit_rate: 0, margin_rate: 0 },
      xof: { value: 0, margin: 0, profit_rate: 0, margin_rate: 0 }
    },
    dozen_selling_price: {
      gmd: { value: 0, margin: 0, profit_rate: 0, margin_rate: 0 },
      xof: { value: 0, margin: 0, profit_rate: 0, margin_rate: 0 }
    },
    package_selling_price: {
      quantity: 0,
      gmd: { value: 0, margin: 0, profit_rate: 0, margin_rate: 0 },
      xof: { value: 0, margin: 0, profit_rate: 0, margin_rate: 0 }
    },
  };

  imported_products: any[] = [];
  parent_product: any;

  constructor(
    public service: ProductService,
    public searchService: SearchService,
    public utilService: UtilService,
    private formBuilder: FormBuilder,
    private routeObserver: ActivatedRoute,
    private router: Router,
    private cdRef: ChangeDetectorRef
  ) {
    super(service, 'stock/product', '', routeObserver);
  }

  ngOnInit() {
    super.ngOnInit();
    
    this.activatedRoute.queryParamMap.subscribe((param: any) => {
      if (param.has('order')) {
        this.parseSortParam(param.get('order'));
      } else {
        this.sortColumn = null;
        this.sortDirection = null;
      }
    });

    this.service.setPageTitle('Articles');
    this.params.packaging_name = 'Carton';
    this.params.selling_currency_id = 6;
    this.params.selling_currency_name = 'gmd';
    this.params.make_buying_and_cost_price_be_the_same = false;

    // UNIVERSAL SEARCH
    this.searchService.show = true;
    this.searchService.activeComponent = 'product';
    this.searchService.searchSubject.subscribe((searchKeyword: string) => {
      if (this.searchService.activeComponent == 'product') {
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

    //SEARCH PARAM
    // PRODUCT SELECT CONFIG
    this.dropdownSettings = this.utilService.DROPDOWN_SETTINGS;
    this.dropdownSettings.singleSelection = true;
    this.dropdownSettings.closeDropDownOnSelection = true;
    this.dropdownSettings.noDataAvailablePlaceholderText = 'Aucun elément disponible';

    this.routeObserver.paramMap.subscribe((params: ParamMap) => {
      const sortParam = params.get('sort_by');
      if (sortParam) {
        this.parseSortParam(sortParam);
      }
    });

  }

  sortProductByName() {
    let url: string = '';
    if(this.params?.sort_product_asc){
      url = '/stock/product/sort/name-desc';
      this.params.sort_product_asc = false;
    }
    else{
      url = '/stock/product/sort/name-asc';
      this.params.sort_product_asc = true;
    }
    this.service.goTo(url);
  }

  initAddForm() {
    this.destroyPreviousForms();
    this.cdRef.detectChanges();
    this.modalTitle = 'Nouvel article';
    this.forms.add = this.formBuilder.group({
      category_id: [null, Validators.required],
      name: [null, Validators.required],
      parent_id: [null],
      reference: [null],
      supplier_id: [null, Validators.required],
      buying_currency_id: [null, Validators.required],
      buying_price: [null, [Validators.required, positiveNumberValidator()]],
      cost_price: [this.cost_prices?.value, [Validators.required, positiveNumberValidator()]],

      packaging_type_id: [14, Validators.required],
      article_per_package: [null, [Validators.required, Validators.min(1)]],
      stock_treshold: [10, [Validators.required, Validators.min(1)]],
      for_half_package_take_stock_from_wharehouse: [1, Validators.required]
    });

    this.params.current_formname = 'add ';
    this.params.make_buying_and_cost_price_be_the_same = true;

    this.service.toggleModal('#modal__form');

  }


  onSelectParentProduct(product: any) {
    if (product) {
      this.parent_product = product;
    } else {
      this.parent_product = null;
    }
  }

  add() {
    const formValue = this.forms.add.value;
    formValue.stock = this.params.stock;
    // add related parent_product_id if selected in form 
    if (this.parent_product) {
      formValue.parent_id = this.parent_product.id;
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
          this.editImage(res.data);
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


  // EDITING

  initEditForm(item: any, index: any) {
    // destroy all previous forms
    this.destroyPreviousForms();
    this.cdRef.detectChanges();
    //set Modal Title Form
    this.modalTitle = "Modification d'un article ";
    //save current item
    this.currentItem = item;
    //save current item index in array data from our service
    this.currentIndex = index;


    //init our edit form
    this.forms.edit = this.formBuilder.group({
      name: [item?.name, Validators.required],
      category_id: [item?.category_id, Validators.required],
      supplier_id: [item?.supplier_id, Validators.required],
      parent_id: [item?.parent_id],
      reference: [item?.reference],

      buying_currency_id: [item?.buying_currency_id, Validators.required],
      buying_price: [item?.buying_price, [Validators.required, positiveNumberValidator()]],
      cost_price: [item?.cost_price, [Validators.required, positiveNumberValidator()]],

      packaging_type_id: [item?.packaging_type_id, Validators.required],
      article_per_package: [item?.article_per_package, [Validators.required, Validators.min(1)]],
      stock_treshold: [item?.stock_treshold, [Validators.required, Validators.min(1)]],

      selling_currency_id: [6, Validators.required],

      retail_price: [item?.retail_price || 0, [Validators.min(0)]],
      retail_price_in_xof: [item?.retail_price_in_xof || 0, [Validators.min(0)]],

      wholesale_selling_price: [item?.wholesale_selling_price || 0, [Validators.min(0)]],
      wholesale_selling_price_in_xof: [item?.wholesale_selling_price_in_xof || 0, [Validators.min(0)]],

      wholesale_half_selling_price: [item?.wholesale_half_selling_price || 0, [Validators.min(0)]],
      wholesale_half_selling_price_in_xof: [item?.wholesale_half_selling_price_in_xof || 0, [Validators.min(0)]],

      dozen_selling_price: [item?.dozen_selling_price || 0, [Validators.min(0)]],
      dozen_selling_price_in_xof: [item?.dozen_selling_price_in_xof || 0, [Validators.min(0)]],

      package_selling_price: [item?.package_selling_price || 0, [Validators.min(0)]],
      package_selling_price_in_xof: [item?.package_selling_price_in_xof || 0, [Validators.min(0)]],
      article_per_custom_package: [item?.article_per_custom_package, [Validators.required, Validators.min(1)]],
      for_half_package_take_stock_from_wharehouse: [item?.for_half_package_take_stock_from_wharehouse, Validators.required]

    });

    // Si l'article actuel a bien un produit parent
    if (item?.parent) {
      this.parent_product = item?.parent;
      //en cas de stock disponible dans le dépot, impossible de changer d'article parent pour un produit donné
      if (parseInt(item?.parent?.stock) > 0) {
        this.parent_product.edit = false;
      }
      else {
        this.parent_product.edit = true;
      }
    }

    this.params.current_formname = 'edit';
    this.params.make_buying_and_cost_price_be_the_same = false;

    //set some properties
    this.whenSelectBuyingCurrency(item.buying_currency_id);
    this.whenSettingBuyingPrice(item.buying_price);
    this.whenSettingCostPrice(item.cost_price);
    this.whenSelectPackagingType(item.packaging_type_id);

    if (item.stock) {
      // fill in advance selling prices both in XOF
      this.params.selling_currency_id = 5;
      this.whenSelectingSellingCurrency(this.params.selling_currency_id);
      this.whenSettingPackageQuantity(item.package_quantity);
      this.whenSettingArticlePerPackageQuantity(item.article_per_package);
      this.whenSettingCostPrice(item.cost_price);
      this.set_wholesale_selling_price(item.wholesale_selling_price_in_xof);
      this.set_wholesale_half_selling_price(item.wholesale_half_selling_price_in_xof);
      this.nombreArticleParPaquet(item?.article_per_custom_package);
      this.set_package_selling_price(item.package_selling_price_in_xof);
      this.set_dozen_selling_price(item.dozen_selling_price_in_xof);
      this.set_retail_price(item.retail_price_in_xof);

      // fill in advance selling prices both in GMD
      this.params.selling_currency_id = 6;
      this.whenSelectingSellingCurrency(this.params.selling_currency_id);
      this.whenSettingPackageQuantity(item.package_quantity);
      this.whenSettingArticlePerPackageQuantity(item.article_per_package);
      this.whenSettingCostPrice(item.cost_price);
      this.set_wholesale_selling_price(item.wholesale_selling_price);
      this.set_wholesale_half_selling_price(item.wholesale_half_selling_price);
      this.nombreArticleParPaquet(item.article_per_custom_package);
      this.set_package_selling_price(item.package_selling_price);
      this.set_dozen_selling_price(item.dozen_selling_price);
      this.set_retail_price(item.retail_price);
    }

    this.service.toggleModal('#modal__form');
  }

  edit() {
    let formValue = this.forms.edit.value;
    // formValue.stock = this.params.stock;
    // add related parent_product_id if selected in form 
    if (this.parent_product) {
      formValue.parent_id = this.parent_product.id;
    } else {
      formValue.parent_id = null;
    }

    this.requesting = true;
    this.service
      .put(this.service.getServerUrl() + '/' + this.currentItem.id, formValue)
      .subscribe(
        (res: any) => {
          if (res.success) {
            this.service.edit(res.data, this.currentIndex);
            this.utilService.getProducts();
            this.utilService.getCustomers();
            this.service.notify('success', 'SUCCESS');
            this.service.toggleModal('#modal__form');
            this.currentItem = null;
            this.requesting = false;
            this.params.editPricetViaExcelFileImport = false;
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

  editImage(item: any) {
    this.currentItem = item;
    this.modalTitle = 'Gestion des images';
    //IMAGE SETTING
    this.utilService.FILE_CONFIG.parent_id = item.id;
    this.utilService.FILE_CONFIG.tableName = 'product';
    this.utilService.FILE_CONFIG.maxFileToUpload = 5;
    this.service.toggleModal('#modal__file');
  }

  // IMPORT EXCEL FILE
  initCreateProductViaExcelImportForm() {
    this.destroyImportForm();
    this.params.createProductViaExcelFileImport = true;
    this.modalTitle = 'Import des articles depuis un fichier excel';
    this.service.toggleModal('#modal__excel');
  }

  createProductViaExcelImport() {
    const input: any = document.getElementById('myInput');
    readXlsxFile(input.files[0]).then((rows: any) => {
      if (rows?.length) {
        //remove column label: they are first elements
        rows.splice(0, 1);
        //format data to product model
        rows.every((row: any) => {
          if (row?.length != 26) {
            this.service.create_notification('info', 'Votre fichier ne doit contenir que 25 colonnes', true, 10000);
            return false;
          }
          this.params.total_imported_file = rows.length;

          if (row[0]) {
            // format packaging
            let packaging_type_id: number = 0;
            if (row[7].toLowerCase() == 'carton')
              packaging_type_id = 14;
            else
              packaging_type_id = 15;

            // format buying currency
            let buying_currency_id: number = 0;
            if (row[3].toLowerCase() == 'usd') {
              buying_currency_id = 8;
            }
            else if (row[3].toLowerCase() == 'fcfa') {
              buying_currency_id = 5;
            }
            else {
              buying_currency_id = 7;
            }

            let for_half_package_take_stock_from_wharehouse:boolean=true;
            // manage demi carton stock dispatch
            if( row[25] && (row[25].toLowerCase() != 'entreprot')){
              for_half_package_take_stock_from_wharehouse = false;
            }

            const product_item: any = {
              name: row[0],
              category_name: row[1],
              reference: row[2],
              buying_currency_id: buying_currency_id,
              buying_price: row[4],
              cost_price: row[5],
              supplier_name: row[6],
              packaging_type_id: packaging_type_id,
              package_quantity: row[8],
              article_per_package: row[9],
              stock_treshold: row[10],
              entrance_date: this.service.mysql_date_format(row[11]),
              wholesale_selling_price: row[12],
              wholesale_selling_price_in_xof: row[13],
              article_per_custom_package: row[16],
              package_selling_price: row[17],
              package_selling_price_in_xof: row[18],
              dozen_selling_price: row[19],
              dozen_selling_price_in_xof: row[20],
              retail_price: row[21],
              retail_price_in_xof: row[22],
              stock: parseInt(row[8]) * parseInt(row[9]),
              additional_fees: row[23],
              parent_product_name: row[24],
              for_half_package_take_stock_from_wharehouse: for_half_package_take_stock_from_wharehouse
            };

            // Ajout conditionnel du champ uniquement si la valeur est définie
            if (row[14] !== null && row[14] !== undefined && row[14] !== '') {
              product_item.wholesale_half_selling_price = row[14];
            }
            if (row[15] !== null && row[15] !== undefined && row[15] !== '') {
              product_item.wholesale_half_selling_price_in_xof = row[15];
            }
            this.imported_products.push(product_item);
            return true;
          }
        });
        //send it to API
        this.storeImportedProductToApi();
      }
      else {
        this.service.create_notification('error', 'Fichier incorrect', true, 10000);
      }
    })

  }

  storeImportedProductToApi() {
    this.service.create_notification('info', 'Importation de ' + this.params.total_imported_file + ' articles', true, 10000);
    const formValue = { products: JSON.stringify(this.imported_products)};
    this.requesting = true;

    this.service.post(this.service.getServerUrl() + '/many', formValue).subscribe(
      (res: any) => {
        if (res.success) {
          this.params.total_imported_file = null;
          this.params.createProductViaExcelFileImport = false;
          this.init();
          this.service.notify('success', 'SUCCESS', true);
          this.service.toggleModal('#modal__excel');
          this.utilService.getProducts();
          this.utilService.getCustomers();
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

  // EDIT PRICES VIA EXCEL FILE
  initEditPriceViaExcelImportForm() {
    this.destroyImportForm();
    this.modalTitle = 'Modification des prix depuis un fichier excel';
    this.params.editPricetViaExcelFileImport = true;
    this.service.toggleModal('#modal__excel');
  }

  editPricesFromExcelFile() {
    const input: any = document.getElementById('priceInput');
    this.imported_products = [];
    readXlsxFile(input.files[0]).then((rows: any) => {

      if (rows?.length) {
        //remove column label: they are first elements
        rows.splice(0, 1);
        //format data to product model
        rows.every((row: any) => {

          if (row?.length != 11) {
            this.service.create_notification('info', 'Votre fichier ne doit contenir que 9 colonnes', true, 10000);
            return false;
          }
          this.params.total_imported_file = rows.length;

          if (row[0]) {
            const product_item: any = {
              name: row[0],
              wholesale_selling_price: row[1],
              wholesale_selling_price_in_xof: row[2],
              package_selling_price: row[5],
              package_selling_price_in_xof: row[6],
              dozen_selling_price: row[7],
              dozen_selling_price_in_xof: row[8],
              retail_price: row[9],
              retail_price_in_xof: row[10],

            };

            // Ajout conditionnel du champ uniquement si la valeur est définie
            if (row[3] !== null && row[3] !== undefined && row[3] !== '') {
              product_item.wholesale_half_selling_price = row[3] ;
            } else {
              product_item.wholesale_half_selling_price = 0;
            }

            if (row[4] !== null && row[4] !== undefined && row[4] !== '') {
              product_item.wholesale_half_selling_price_in_xof = row[4];
            } else {
              product_item.wholesale_half_selling_price_in_xof = 0;
            }
            
            this.imported_products.push(product_item);
            return true;
          }
        });
        //send it to API
        this.storeImportedPriceToApi();
      }
      else {
        this.service.create_notification('error', 'Fichier incorrect', true, 10000);
      }
    })

  }

  storeImportedPriceToApi() {
    this.service.create_notification('info', 'Modification de ' + this.params.total_imported_file + ' articles', true, 10000);
    const formValue = { products: JSON.stringify(this.imported_products)};
    this.requesting = true;

    this.service.put(this.service.getServerUrl() + '/prices/many', formValue).subscribe(
      (res: any) => {
        if (res.success) {
          this.params.total_imported_file = null;
          this.params.editPricetViaExcelFileImport = false;
          this.init();
          this.service.create_notification('success', 'Prix modifié avec succèss', true, 6000);
          this.service.toggleModal('#modal__excel');
          this.utilService.getProducts();
          this.utilService.getCustomers();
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

  whenSelectBuyingCurrency($event: any) {
    if ($event?.target?.value || $event) {
      this.params.buying_currency_id = $event?.target?.value || $event;
      // auto update depending data in case it has been already set
      if (this.params.buying_price) {
        this.whenSettingBuyingPrice(this.params.buying_price);
      }
      if (this.price_and_profit.retail_price.value) {
        this.set_retail_price();
      }
    }
  }

  whenSelectPackagingType($event: any) {
    const packaging_type = $event?.target?.value || $event;
    const packaging: any = this.utilService.getSelectedPackagingDetails(packaging_type);
    this.params.packaging_name = packaging.name;

  }


  whenSettingBuyingPrice($param: any) {
    this.params.buying_price = this.utilService.zeroOrValue([$param?.target?.value, $param]);
    //PATCH VALUE TO COST_PRICE IN FORM    
    if (this.forms?.add && this.params.make_buying_and_cost_price_be_the_same) {
      this.cost_prices.value = this.params.buying_price;
      this.setFormControlValue('add', 'cost_price', this.params.buying_price);
    }
    else if (this.forms?.edit && this.params.make_buying_and_cost_price_be_the_same) {
      this.cost_prices.value = this.params.buying_price;
      this.setFormControlValue('edit', 'cost_price', this.params.buying_price);
    }
    //set cost price
    this.whenSettingCostPrice(this.cost_prices.value);
  }

  whenSelectingSellingCurrency($event: any) {
    if ($event?.target?.value || $event) {
      this.params.selling_currency_id = $event?.target?.value || $event;
      this.params.selling_currency_id == 6 ?
        this.params.selling_currency_name = 'gmd' :
        this.params.selling_currency_name = 'xof';

      this.update_operations();
    }
  }

  whenSettingPackageQuantity($event: any) {
    this.params.package_quantity = $event?.target?.value || $event;
  }


  whenSettingArticlePerPackageQuantity($event: any) {
    this.params.article_per_package_quantity = $event?.target?.value || $event;
    if (this.price_and_profit.package_selling_price[this.params.selling_currency_name].value) {
      this.set_package_selling_price();
    }
  }

  whenSettingCostPrice($event: any) {
    this.cost_prices.value = $event?.target?.value || $event;

    //buying_currency_id must be set before continue
    if (!this.params.buying_currency_id) {
      this.service.create_notification('info', "Préciser d'abord la devise d'achat du produit", true, 5000);
      return false;
    }

    // CONVERT COST PRICES BOTH IN GMD AND XOF
    this.cost_prices.in_gmd = this.utilService.convertfromAnyCurrencyToGmd(this.params.buying_currency_id, this.cost_prices.value).toFixed(2);
    this.cost_prices.in_xof = this.utilService.convertToAnyCurrency(this.params.buying_currency_id, this.cost_prices.value, 5).toFixed(2);

    this.update_operations();
  }

  set_wholesale_selling_price($event?: any, pricing_type: string = 'wholesale_selling_price') {
    if (!this.params.package_quantity || !this.params.article_per_package_quantity) {
      const message: string = 'Veuillez preciser le stock disponible';
      this.service.create_notification('info', message, true, 5000);
      return false;
    }
    this.params.stock = this.params.package_quantity * this.params.article_per_package_quantity;
    this.set_prices_and_profits($event || this.price_and_profit.wholesale_selling_price[this.params.selling_currency_name].value, pricing_type, this.params.article_per_package_quantity);
  }


  set_wholesale_half_selling_price($event?: any, pricing_type: string = 'wholesale_half_selling_price') {
    if (!this.params.package_quantity || !this.params.article_per_package_quantity) {
      const message: string = 'Veuillez preciser le stock disponible';
      this.service.create_notification('info', message, true, 5000);
      return false;
    }

    const half_quantity = parseInt(this.params.article_per_package_quantity) / 2;

    this.set_prices_and_profits($event || this.price_and_profit.wholesale_half_selling_price[this.params.selling_currency_name].value, pricing_type, half_quantity);
  }

  nombreArticleParPaquet($event: any) {
    this.price_and_profit.package_selling_price.quantity = $event?.target?.value || $event;
    if (this.price_and_profit.package_selling_price[this.params.selling_currency_name].value) {
      this.set_package_selling_price();
    }
  }

  set_package_selling_price($event?: any, pricing_type: string = 'package_selling_price') {
    if (!this.price_and_profit.package_selling_price.quantity) {
      const message: string = "Veuillez preciser le nombre de pièces par paquet";
      this.service.create_notification('info', message, true, 5000);
      return false;
    }
    this.set_prices_and_profits($event || this.price_and_profit.package_selling_price[this.params.selling_currency_name].value, pricing_type, this.price_and_profit.package_selling_price.quantity);
  }

  set_dozen_selling_price($event?: any, pricing_type: string = 'dozen_selling_price') {
    this.set_prices_and_profits($event || this.price_and_profit.dozen_selling_price[this.params.selling_currency_name].value, pricing_type, 12);
  }

  set_retail_price($event?: any, pricing_type: string = 'retail_price') {
    this.set_prices_and_profits($event || this.price_and_profit.retail_price[this.params.selling_currency_name].value, pricing_type, 1);
  }

  set_prices_and_profits($event: any, pricing_type: string, quantity: number) {
    if (((!this.params.selling_currency_id || !this.params.buying_price) && this.params.current_formname == 'add ') || !this.params.buying_price && this.params.current_formname == 'edit ') {
      this.service.create_notification('info', 'Preciser la devise d\'achat, le prix d\'achat unitaire, et la devise de vente ', true, 10000);
      return false;
    }


    const selling_price: number = $event?.target?.value || $event;
    this.price_and_profit[pricing_type][this.params.selling_currency_name].value = selling_price;
    this.pricing_type = pricing_type;

    // const selling_price_converted_to_buying_currency: any = this.utilService.convertToAnyCurrency(this.params.selling_currency_id, selling_price, this.params.buying_currency_id).toFixed(2);
    let cost_price_in_current_currency: number = 0;
    if (this.params.selling_currency_id == 5) {
      cost_price_in_current_currency = this.cost_prices.in_xof;
    }
    else {
      cost_price_in_current_currency = this.cost_prices.in_gmd;
    }

    let margin: any = this.utilService.margin(selling_price, cost_price_in_current_currency, quantity).toFixed(2);
    let profit_rate: any = this.utilService.profit_rate(margin, cost_price_in_current_currency, quantity).toFixed(2);
    let margin_rate: any = this.utilService.margin_rate(margin, selling_price).toFixed(2);
    // mise a jour des données sur la vue
    this.price_and_profit[pricing_type][this.params.selling_currency_name].margin = margin;
    this.price_and_profit[pricing_type][this.params.selling_currency_name].profit_rate = profit_rate || 0;
    this.price_and_profit[pricing_type][this.params.selling_currency_name].margin_rate = margin_rate || 0;
  }

  //update affiliated operations
  update_operations() {
    if (this.params?.package_quantity && this.params?.article_per_package_quantity) {
      this.set_wholesale_selling_price();
    }

    if (this.price_and_profit.package_selling_price.quantity) {
      this.set_package_selling_price();
    }

    this.set_dozen_selling_price();
    this.set_retail_price();
  }

  private destroyImportForm() {
    this.params.editPricetViaExcelFileImport = false;
    this.params.createProductViaExcelFileImport = false;
  }

  private destroyPreviousForms() {
    this.forms.add = null;
    this.forms.edit = null;
    this.params = {};

    // RESET VALUES
    this.params.packaging_name = 'Carton';
    this.params.selling_currency_id = 6;
    this.params.selling_currency_name = 'gmd';
    this.parent_product = null;

    this.cost_prices = { value: 0, in_gmd: 0, in_xof: 0 };
    this.price_and_profit = {
      retail_price: {
        gmd: { value: 0, margin: 0, profit_rate: 0, margin_rate: 0 },
        xof: { value: 0, margin: 0, profit_rate: 0, margin_rate: 0 }
      },
      wholesale_selling_price: {
        gmd: { value: 0, margin: 0, profit_rate: 0, margin_rate: 0 },
        xof: { value: 0, margin: 0, profit_rate: 0, margin_rate: 0 }
      },
      wholesale_half_selling_price: {
        gmd: { value: 0, margin: 0, profit_rate: 0, margin_rate: 0 },
        xof: { value: 0, margin: 0, profit_rate: 0, margin_rate: 0 }
      },
      dozen_selling_price: {
        gmd: { value: 0, margin: 0, profit_rate: 0, margin_rate: 0 },
        xof: { value: 0, margin: 0, profit_rate: 0, margin_rate: 0 }
      },
      package_selling_price: {
        quantity: 0,
        gmd: { value: 0, margin: 0, profit_rate: 0, margin_rate: 0 },
        xof: { value: 0, margin: 0, profit_rate: 0, margin_rate: 0 }
      },
    };
  }

  checkForm() {
    console.log(this.forms.edit);
  }
}




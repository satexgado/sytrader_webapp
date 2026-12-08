import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { CustomerPickerComponent } from './customer-picker/customer-picker.component';
import { BaseComponent } from 'src/app/shared-module/base.component';
import { FormBuilder, FormGroup, Validators, Form, FormArray } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { SearchService } from 'src/app/services/base/search.service';
import { OrderService } from 'src/app/services/sales/order.service';
import { UtilService } from 'src/app/services/config/util.service';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { Subject } from 'rxjs';

export type OrderDetail = {
  id: number;
  product_id: number;
  packaging_id: number;
  laravel_through_key: number;
  unit_price: number;
};

@Component({
  selector: 'app-create-sales',
  templateUrl: './create-sales.component.html',
  styleUrls: ['./create-sales.component.css']
})
export class CreateSalesComponent extends BaseComponent implements OnInit, OnDestroy {
  
  /** Sur téléphone : récapitulatif ouvert depuis la barre du bas. */
  detailsOpen = false;
  @ViewChild(CustomerPickerComponent) customerPicker: CustomerPickerComponent;
  private historyCache: { customer: any, latest: OrderDetail[] };
  changePage: Subject<{event: any, product_index: number}> = new Subject<{event: any, product_index: number}>();
  
  serviceGroup = this.formBuilder.group({
    services: new FormArray([])
  })

  get serviceArray() {
    return this.serviceGroup.get('services') as FormArray;
  }
    
  createServicesArray() {
    return this.formBuilder.group({
      name: ['', Validators.required],
      price: [0, Validators.required]
    });
  }

  getServicesArray() {
    return this.serviceArray.controls;
  }

  addServiceArray() {    
    this.serviceArray.push(this.createServicesArray());
    this.sumTotal();
  }

  removeServiceArray(index: number) {
    this.serviceArray.removeAt(index);
    this.sumTotal();
  }

  onSearchChange($event: any) {
    this.changePage.next({event: $event, product_index: 0});
  }

  constructor(
    public service: OrderService,
    public utilService: UtilService,
    public searchService: SearchService,
    private formBuilder: FormBuilder,
    private routeObserver: ActivatedRoute
  ) {
    super(service, '/sales/create', '', routeObserver);
    this.canInitData = false;
  }

  ngOnInit() {
    super.ngOnInit();
    this.params.can_order = false;

    this.changePage.pipe(
      debounceTime(1500),
      distinctUntilChanged()
    )
    .subscribe((page:{event: any, product_index: number}) => this.onSelectQuantity(page.event, page.product_index));

    this.service.setPageTitle('Nouvelle vente');
    // La vente a sa propre recherche d'articles et de clients : pas de recherche dans l'en-tête.
    this.searchService.show = false;

    this.service.quantities = this.service.randomNumber(1, 1, 500);
    this.service.packagings_and_prices = {
      gmd: [
        { packaging: 'Carton', price_type: 'wholesale_selling_price' },
        { packaging: 'Demi carton', price_type: 'wholesale_half_selling_price' },
        { packaging: 'Paquet', price_type: 'package_selling_price' },
        { packaging: 'Douzaine', price_type: 'dozen_selling_price' },
        { packaging: 'Pièce', price_type: 'retail_price' }
      ],
      xof: [
        { packaging: 'Carton', price_type: 'wholesale_selling_price_in_xof' },
        { packaging: 'Demi carton', price_type: 'wholesale_half_selling_price_in_xof' },
        { packaging: 'Paquet', price_type: 'package_selling_price_in_xof' },
        { packaging: 'Douzaine', price_type: 'dozen_selling_price_in_xof' },
        { packaging: 'Pièce', price_type: 'retail_price_in_xof' }
      ],
    };

    // PRODUCT SELECT CONFIG
    this.service.dropdownSettings = this.utilService.DROPDOWN_SETTINGS;
    this.service.dropdownSettings.singleSelection = true;
    this.service.dropdownSettings.closeDropDownOnSelection = true;
    this.service.dropdownSettings.noDataAvailablePlaceholderText = 'Veuillez patienter...';
    this.service.dropdownSettings.clearSearchFilter = true;
    this.service.dropdownSettings.allowRemoteDataSearch = true;

  }

  // ---------- Aides d'affichage de l'écran ----------

  /** Choix d'une tuile : sans client, la ligne n'aurait pas de prix, on demande donc le client d'abord. */
  onTile(product: any) {
    if (!this.service.customer) {
      // Après ce clic : sinon il atteint le document et referme aussitôt la liste.
      setTimeout(() => this.customerPicker.open());
      return;
    }
    this.onSelectProduct(product);
  }

  /** Prix que prendra la ligne à l'ajout : conditionnement « Carton », prix déjà payé par le client s'il existe. */
  previewPrice = (product: any): number | null => {
    const customer = this.service.customer;
    if (!customer || !this.service.packagings_and_prices) {
      return null;
    }
    if (!this.historyCache || this.historyCache.customer !== customer) {
      this.historyCache = { customer, latest: this.getLatestPerProductAndPackaging(customer.product_paid_history || []) };
    }
    const priceName = this.getPriceNameByPackagingAndCurrency('Carton', customer.currency_id);
    const carton = this.utilService.PACKAGING_AND_PRICES.find((item: any) => item.meta == 'Carton');
    const paid = carton && this.historyCache.latest.find((item) => item.product_id === product.id && item.packaging_id == carton.id);
    const price = paid ? paid.unit_price : product[priceName];

    return price === undefined || price === null ? null : price;
  }

  changeQuantity(index: number, step: number) {
    const current = parseInt(this.service.cart[index].quantity, 10) || 1;
    this.onSelectQuantity(Math.max(1, current + step), index);
  }

  /** Total des services ajoutés (livraison…). */
  get servicesTotal(): number {
    return this.serviceArray.controls.reduce((sum: number, control: any) => sum + (parseInt(control.value.price, 10) || 0), 0);
  }

  /** Total des articles seuls (le total de la commande compte aussi les services). */
  get linesTotal(): number {
    return (this.service.total || 0) - this.servicesTotal;
  }

  /** Ce qui empêche encore d'enregistrer, ou null si la commande est prête. */
  get missing(): string | null {
    if (!this.service.customer) {
      return 'Choisissez un client.';
    }
    if (!this.service.cart.length) {
      return 'Ajoutez au moins un article.';
    }
    if (!(this.service.total > 0)) {
      return 'Choisissez le conditionnement ou le prix des articles.';
    }
    if (this.service.stock_errors) {
      return 'Stock insuffisant pour les lignes en rouge.';
    }
    return null;
  }


  onSelectCustomer($client: any) {
    if ($client) {
      this.service.customer = this.utilService.findCustomer($client.id);
      // prix déjà payés par ce client : arrivent juste après le choix ; les tuiles se recalculent alors
      const chosen = this.service.customer;
      this.utilService.loadPaidHistory(chosen).then(() => {
        if (this.service.customer === chosen) {
          this.historyCache = null;
        }
      });
      //update calculations
      if (this.service.cart.length) {
        this.service.cart.forEach((item: any) => {
          if (item.selected_price) {
            item.selected_price = this.getPriceNameByPackagingAndCurrency(item.selected_packaging, this.service.customer.currency_id);
            if (!item.quantity) {
              item.quantity = 1;
            }
            item.s_total = parseInt(item.quantity) * parseFloat(item[item.selected_price]);
          }
        });
        //sum all
        this.sumTotal();
      }
    }
  }

  onSelectProduct(product: any) {
    if (product) {
      this.sort();
      this.params.can_order = false;
      product.quantity = 1;
      this.service.cart.unshift(JSON.parse(JSON.stringify(product)));
       if(this.service.customer && this.service.customer.product_paid_history) {
        const latestPerProductAndPackaging = this.getLatestPerProductAndPackaging(this.service.customer.product_paid_history);
        const latestProduct = latestPerProductAndPackaging.filter((item: OrderDetail) => item.product_id === product.id);

        latestProduct.forEach((productPaidHistory: OrderDetail) => {
          const selected_packaging = this.utilService.PACKAGING_AND_PRICES.find((item: any) => item.id == productPaidHistory.packaging_id).meta;
          const price_name: string = this.getPriceNameByPackagingAndCurrency(selected_packaging, this.service.customer.currency_id);
          this.service.cart[0][price_name+'_client'] = productPaidHistory.unit_price;
          this.service.cart[0][price_name+'_produit'] = this.service.cart[0][price_name];
          this.service.cart[0][price_name] = productPaidHistory.unit_price;
        });
      }
      this.onSelectPackaging('Carton', 0);
      this.searchKeyword = '';
    }
  }

  clear() {
    this.detailsOpen = false;
    this.service.clear();
    this.ngOnInit();
  }


  removeProductFromCart(index: number) {
    this.service.cart.splice(index, 1);
    //perform operations
    this.sumTotal();
  }

  onSelectPackaging($event: any, product_index: number) {
    const selected_packaging = $event?.target?.value || $event;
    const packaging_id = this.utilService.PACKAGING_AND_PRICES.find((item: any) => item.meta == selected_packaging).id;
    if (selected_packaging && this.service.customer) {
      const price_name: string = this.getPriceNameByPackagingAndCurrency(selected_packaging, this.service.customer.currency_id);
      this.service.cart[product_index].selected_price = price_name;
      this.service.cart[product_index].unit_price = this.service.cart[product_index][price_name];
      this.service.cart[product_index].selected_packaging = selected_packaging;
      this.service.cart[product_index].packaging_id = packaging_id;

      let quantity_per_package: number = 1;
      if (packaging_id == 10) {
        quantity_per_package = 1;
      }
      else if (packaging_id == 11) {
        quantity_per_package = this.service.cart[product_index].article_per_package;
      }
      else if (packaging_id == 12) {
        quantity_per_package = 12;
      }
      else if (packaging_id == 13) {
        quantity_per_package = this.service.cart[product_index].article_per_custom_package;
      }

      this.service.cart[product_index].quantity_per_package = quantity_per_package;
      quantity_per_package = 0;

      //update quantity
      this.onSelectQuantity(this.service.cart[product_index].quantity, product_index);
    }
  }

  onSelectQuantity($event: any, product_index: number) {
    
    this.service.hide_notification();
    const selected_quantity: number = $event?.target?.value || $event;
    const total_selected_item: number = this.utilService.calculateItems(this.service.cart[product_index].selected_packaging, selected_quantity, { 'colisage_carton': this.service.cart[product_index].article_per_package, 'colisage_paquet': this.service.cart[product_index].article_per_custom_package });

    if (selected_quantity) {
      // in case of insufiscient stock
      if (!this.utilService.isStockAvailble(total_selected_item, this.service.cart[product_index])) {
        let available_package: number = this.service.cart[product_index].stock / this.service.cart[product_index].article_per_package;
        this.service.create_notification('error', 'Stock insuffisant, vérifiez la disponibilité dans la colonne stock', true, 7000);
        this.service.cart[product_index].stock_error = true;
        this.service.cart[product_index].quantity = selected_quantity;
        this.sumSingleCartItem(product_index);
      }
      else{
        this.service.cart[product_index].quantity = selected_quantity;
        this.service.cart[product_index].total_selected_item = total_selected_item;
        this.service.cart[product_index].stock_error = false;
        //perform operations
        this.sumSingleCartItem(product_index);
      }
    }
  }

  sumSingleCartItem(index: number) {
    // IN CASE QUANTITY HASN'T BEEN SET
    if (!this.service.cart[index].quantity) {
      this.service.cart[index].quantity = 1;
    }
    this.service.cart[index].s_total = parseInt(this.service.cart[index].quantity) * parseFloat(this.service.cart[index][this.service.cart[index].selected_price]);
    //sum all
    this.sumTotal();
  }

  setDiscount($event: any) {
    if (!isNaN(parseInt($event?.target?.value))) {
      this.service.discount_amount = parseInt($event?.target?.value);
      this.sumTotal();
    }
  }

  setUnitPrice($event: any, product_index: number) {
    const new_unit_price = parseInt($event?.target?.value);
    if (!isNaN(new_unit_price) && new_unit_price >= 0) {
      this.service.cart[product_index][this.service.cart[product_index]?.selected_price] = new_unit_price;
      this.service.cart[product_index].unit_price = new_unit_price;
      this.sumSingleCartItem(product_index);
    }
  }

  sumTotal() {
    if (this.service.cart.length) {
      if (this.params.can_order) {
        this.sort();
      }

      let sub_total: number = 0;
      this.service.total = 0;
      this.service.stock_errors = 0;
      this.service.cart.forEach((item: any) => {
        if (item.selected_price && item.quantity) {
          this.service.total += parseInt(item.quantity) * parseFloat(item[item.selected_price]);
        }
        
        if(item?.stock_error == true){
          this.service.stock_errors++;
        }
      });
      
      this.service.final_amount = this.service.total - this.service.discount_amount;
    }
    else {
      this.service.total = 0;
      this.service.final_amount = this.service.total
    }

    if(this.serviceArray.controls.length){
      let serviceTotal: number = 0;
      
      this.serviceArray.controls.forEach((item: any) => {
        if(item.value.price){
          serviceTotal += parseInt(item.value.price);
        }
      });
      this.service.total += serviceTotal;
      this.service.final_amount += serviceTotal;
    }
  }

  sort() {
    //sort current product inside cart
    this.service.cart.sort((a, b) => (a.name > b.name) ? 1 : ((b.name > a.name) ? -1 : 0));
  }


  // RECUPERE LA BONNE APPELATION DU PRIX EN FONCTION DU PACKAGING ET DE LA MONNAIE SELECTIONNEE
  private getPriceNameByPackagingAndCurrency(packaging: string, currency_id: number): string {
    if (currency_id == 6) {
      //GMD
      const item: any = this.service.packagings_and_prices.gmd.find((item: any) => item.packaging == packaging);
      return item.price_type;
    }
    else if (currency_id == 5) {
      //XOF
      const item: any = this.service.packagings_and_prices.xof.find((item: any) => item.packaging == packaging);
      return item.price_type;
    }
    return '';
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

  add() {
    this.sort();
    const formValue = {
      customer_id: this.service.customer.id,
      currency_id: this.service.customer.currency_id,
      fixed_amount: this.service.total,
      final_amount: this.service.final_amount,
      cart: this.compressCartUltra(this.service.cart),
      has_paid: this.service.has_paid,
      services: this.compressServiceUltra(this.serviceGroup.value.services),
    };

    this.requesting = true;

    this.service.post(this.service.getServerUrl(), formValue).subscribe(
      (res: any) => {
        if (res.success) {
          this.utilService.getProducts();
          this.utilService.getCustomers();
          this.requesting = false;
          this.service.clear();
          this.service.create_notification('success', 'Commande créée avec succès', true, 5000);
          this.service.goTo('/sales/order');
        } else {
          this.service.notify('error', 'ERROR');
          this.requesting = false;
        }
      },
      (error: any) => {
        this.service.notifyError(error);
        this.requesting = false;
      }
    );
  }

  /// Client price function starts here

  

  getLatestPerProductAndPackaging(data: OrderDetail[]): OrderDetail[] {
    const map = new Map<string, OrderDetail>();

    for (const item of data) {
      const key = `${item.product_id}-${item.packaging_id}`;

      // Keep only the item with the highest ID (latest)
      if (!map.has(key) || item.id > map.get(key)!.id) {
        map.set(key, item);
      }
    }

    return Array.from(map.values());
  }

  ///client price function ends here

  ngOnDestroy() {
    this.changePage.unsubscribe();
  }
}



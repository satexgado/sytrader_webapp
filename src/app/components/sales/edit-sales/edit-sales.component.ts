import { Component, OnInit } from '@angular/core';
import { BaseComponent } from 'src/app/shared-module/base.component';
import { FormBuilder, FormGroup, Validators, Form, FormArray, FormControl } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { SearchService } from 'src/app/services/base/search.service';
import { OrderService } from 'src/app/services/sales/order.service';
import { UtilService } from 'src/app/services/config/util.service';
import { OrderDetail } from '../create-sales/create-sales.component';


@Component({
  selector: 'app-edit-sales',
  templateUrl: './edit-sales.component.html',
  styleUrls: ['./edit-sales.component.css']
})
export class EditSalesComponent extends BaseComponent implements OnInit {
  customer: any;
  cart: any[] = [];
  currency_name: any;
  quantities: any[];
  packagings_and_prices: any;
  total: number = 0;
  final_amount: number = 0;
  discount_amount: number = 0;
  has_paid: boolean = false;
  dropdownSettings: any = {};
  stock_errors: number = 0;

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

    // GET ITEM TO EDIT THEN INTIT FORM
    this.id = parseInt(this.activatedRoute.snapshot.paramMap.get("id"));
    this.requestings.get_by_id = true;
    this.service.get('order/' + this.id).subscribe((res: any) => {
      this.requestings.get_by_id = false;
      this.service.single = res?.data;
      //INIT FORM
      this.loadItemToEdit();
    });

    this.service.setPageTitle('Modifier la vente');
    // UNIVERSAL SEARCH
    this.searchService.show = false;

    this.quantities = this.service.randomNumber(1, 1, 100);
    this.packagings_and_prices = {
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
    this.dropdownSettings = this.utilService.DROPDOWN_SETTINGS;
    this.dropdownSettings.singleSelection = true;
    this.dropdownSettings.closeDropDownOnSelection = true;
    this.dropdownSettings.noDataAvailablePlaceholderText = 'Aucun produit disponible';

  }

  private loadItemToEdit() {
    //LOAD ORDER TO EDIT
    this.onSelectCustomer(this.service.single.customer_id);
    let index: number = 0;
    //SET DISCOUNT AMOUNT
    this.discount_amount = this.service.single.fixed_amount - this.service.single.final_amount;
    //PREPARE AND LOAD CART ITEM
    this.service.single.details.forEach((item: any) => {
      item.product.package_quantity = item.package_quantity;
      const packaging: string = this.utilService.PACKAGING_AND_PRICES.find((element: any) => element.id == item.packaging_id).meta;
      const price_name: string = this.getPriceNameByPackagingAndCurrency(packaging, this.customer.currency_id);
      item.product[price_name] = item.unit_price;
      this.cart.push(item.product);
      if(this.customer && this.customer.product_paid_history) {
        const latestPerProductAndPackaging = this.getLatestPerProductAndPackaging(this.customer.product_paid_history);
        const latestProduct = latestPerProductAndPackaging.filter((order66: OrderDetail) => order66.product_id === item.id);

        latestProduct.forEach((productPaidHistory: OrderDetail) => {
          const selected_packaging = this.utilService.PACKAGING_AND_PRICES.find((order66: any) => order66.id == productPaidHistory.packaging_id).meta;
          const price_name: string = this.getPriceNameByPackagingAndCurrency(selected_packaging, this.customer.currency_id);
          this.cart[this.cart.length - 1][price_name+'_client'] = productPaidHistory.unit_price;
          this.cart[this.cart.length - 1][price_name+'_produit'] = this.cart[this.cart.length - 1][price_name];
          this.cart[this.cart.length - 1][price_name] = productPaidHistory.unit_price;
        });
      }
      this.onSelectPackaging(packaging, index);
      this.onSelectQuantity(item.package_quantity, index);
      index++;
    });
    //Prepare and load services
    this.service.single.services.forEach((item: any) => {
      const serviceGrp = this.formBuilder.group({
        name: new FormControl(item.name, Validators.required),
        price: new FormControl(item.price, Validators.required)
      });
      this.serviceArray.push(serviceGrp);
      this.sumTotal();
    });
  }

  onSelectCustomer(customer: any) {
    if (customer) {
      this.customer = this.utilService.findCustomer(customer?.id || customer);
      this.utilService.loadPaidHistory(this.customer); // prix déjà payés : plus dans la liste des clients
      //update calculations
      if (this.cart.length) {
        this.cart.forEach((item: any) => {
          if (item.selected_price) {
            item.selected_price = this.getPriceNameByPackagingAndCurrency(item.selected_packaging, this.customer.currency_id);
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
      // product.package_quantity = 1;
      product.quantity = 1;
      this.cart.unshift(JSON.parse(JSON.stringify(product)));
      if(this.customer && this.customer.product_paid_history) {
        const latestPerProductAndPackaging = this.getLatestPerProductAndPackaging(this.customer.product_paid_history);
        const latestProduct = latestPerProductAndPackaging.filter((item: OrderDetail) => item.product_id === product.id);

        latestProduct.forEach((productPaidHistory: OrderDetail) => {
          const selected_packaging = this.utilService.PACKAGING_AND_PRICES.find((item: any) => item.id == productPaidHistory.packaging_id).meta;
          const price_name: string = this.getPriceNameByPackagingAndCurrency(selected_packaging, this.customer.currency_id);
          this.cart[0][price_name+'_client'] = productPaidHistory.unit_price;
          this.cart[0][price_name+'_produit'] = this.cart[0][price_name];
          this.cart[0][price_name] = productPaidHistory.unit_price;
          console.log(this.cart[0]);
        });
      }
      this.onSelectPackaging('Carton', 0);
      this.searchKeyword = '';
    }
  }

  removeProductFromCart(index: number) {
    this.cart.splice(index, 1);
    //perform operations
    this.sumTotal();
  }

  onSelectPackaging($event: any, product_index: number) {
    const selected_packaging = $event?.target?.value || $event;
    const packaging_id = this.utilService.PACKAGING_AND_PRICES.find((item: any) => item.meta == selected_packaging).id;
    if (selected_packaging && this.customer) {
      const price_name: string = this.getPriceNameByPackagingAndCurrency(selected_packaging, this.customer.currency_id);
      this.cart[product_index].selected_price = price_name;
      this.cart[product_index].unit_price = this.cart[product_index][price_name];
      this.cart[product_index].selected_packaging = selected_packaging;
      this.cart[product_index].packaging_id = packaging_id;


      let quantity_per_package: number = 1;
      if (packaging_id == 10) {
        quantity_per_package = 1;
      }
      else if (packaging_id == 11) {
        quantity_per_package = this.cart[product_index].article_per_package;
      }
      else if (packaging_id == 12) {
        quantity_per_package = 12;
      }
      else if (packaging_id == 13) {
        quantity_per_package = this.cart[product_index].article_per_custom_package;
      }

      this.cart[product_index].quantity_per_package = quantity_per_package;
      quantity_per_package = 0;
      //update quantity
      this.onSelectQuantity(this.cart[product_index].quantity, product_index);
    }
  }

  onSelectQuantity($event: any, product_index: number) {
    this.service.hide_notification();
    const selected_quantity: number = $event?.target?.value || $event;

    const total_selected_item: number = this.utilService.calculateItems(this.cart[product_index].selected_packaging, selected_quantity, { 'colisage_carton': this.cart[product_index].article_per_package, 'colisage_paquet': this.cart[product_index].article_per_custom_package });

    if (selected_quantity) {
      // in case of insufiscient stock
      if (!this.utilService.isStockAvailble(total_selected_item, this.cart[product_index])) {
        let available_package: number = this.cart[product_index].stock / this.cart[product_index].article_per_package;
        this.service.create_notification('error', 'Stock insuffisant, vérifiez la disponibilité dans la colonne stock', true, 7000);
        this.cart[product_index].stock_error = true;
        this.cart[product_index].quantity = selected_quantity;
        this.sumSingleCartItem(product_index);
      }
      else {
        this.cart[product_index].quantity = selected_quantity;
        this.cart[product_index].total_selected_item = total_selected_item;
        this.cart[product_index].stock_error = false;
        //perform operations
        this.sumSingleCartItem(product_index);
      }
    }
  }

  setDiscount($event: any) {
    if (!isNaN(parseInt($event?.target?.value))) {
      this.discount_amount = parseInt($event?.target?.value);
      this.sumTotal();
    }
  }

  setUnitPrice($event: any, product_index: number) {
    const new_unit_price = parseInt($event?.target?.value);
    if (!isNaN(new_unit_price) && new_unit_price >= 0) {
      this.cart[product_index][this.cart[product_index]?.selected_price] = new_unit_price;
      this.cart[product_index].unit_price = new_unit_price;
      this.sumSingleCartItem(product_index);
    }
  }


  sumSingleCartItem(index: number) {
    // IN CASE QUANTITY HASN'T BEEN SET
    if (!this.cart[index].quantity) {
      this.cart[index].quantity = 1;
    }
    this.cart[index].s_total = parseInt(this.cart[index].quantity) * parseFloat(this.cart[index][this.cart[index].selected_price]);
    //sum all
    this.sumTotal();
  }

  sumTotal() {
    if (this.cart.length) {
      let sub_total: number = 0;
      this.total = 0;
      this.stock_errors = 0;
      this.cart.forEach((item: any) => {
        if (item.selected_price && item.quantity) {
          this.total += parseInt(item.quantity) * parseFloat(item[item.selected_price]);
        }

        if (item?.stock_error == true) {
          this.stock_errors++;
        }
      });

      this.final_amount = this.total - this.discount_amount;
    }
    else {
      this.total = 0;
      this.final_amount = this.total
    }

    if(this.serviceArray.controls.length){
      let serviceTotal: number = 0;
      
      this.serviceArray.controls.forEach((item: any) => {
        if(item.value.price){
          serviceTotal += parseInt(item.value.price);
        }
      });
      this.total += serviceTotal;
      this.final_amount += serviceTotal;
    }
  }

  sort() {
    //sort current product in inside cart
    this.cart.sort((a, b) => (a.name > b.name) ? 1 : ((b.name > a.name) ? -1 : 0));
  }



  // RECUPERE LA BONNE APPELATION DU PRIX EN FOCNTION DU PACKAGING ET DE LA MONNAIE SELECTIONNEE
  private getPriceNameByPackagingAndCurrency(packaging: string, currency_id: number): string {
    if (currency_id == 6) {
      //GMD
      const item: any = this.packagings_and_prices?.gmd.find((item: any) => item.packaging == packaging);
      return item?.price_type;
    }
    else if (currency_id == 5) {
      //XOF
      const item: any = this.packagings_and_prices?.xof.find((item: any) => item.packaging == packaging);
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

  edit() {
    this.sort();
    const formValue = {
      customer_id: this.customer.id,
      currency_id: this.customer.currency_id,
      fixed_amount: this.total,
      final_amount: this.final_amount,
      cart: this.compressCartUltra(this.cart),
      has_paid: this.has_paid,
      services: this.compressServiceUltra(this.serviceGroup.value.services),
    };

    this.requesting = true;

    this.service.put(this.service.getServerUrl() + '/' + this.service.single.id, formValue).subscribe(
      (res: any) => {
        if (res.success) {
          this.utilService.getProducts();
          this.utilService.getCustomers();
          this.requesting = false;
          this.service.create_notification('success', 'Commande Modifiée avec succès', true, 5000);
          localStorage.removeItem('orderToEdit');
          this.service.goTo('/sales/order/details/' + this.service.single.id);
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
}



import { SearchService } from 'src/app/services/base/search.service';
import { Component, OnInit } from '@angular/core';
import { BaseComponent } from 'src/app/shared-module/base.component';
import { FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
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

  constructor(
    public service: OrderService,
    public searchService: SearchService,
    public utilService: UtilService,
    private formBuilder: FormBuilder,
    private routeObserver: ActivatedRoute
  ) {
    super(service, 'sales/debt', '/by-status/21', routeObserver);

    this.purgeCacheBefore = true;
  }

  ngOnInit() {
    super.ngOnInit();

    this.service.setPageTitle('Factures Impayées');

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
        // trigger when searchKeyword is deleted inside input, so we reset origin data
        if (searchKeyword == 'RESET-ORGIN-DATA') {
          this.service.goTo(this.localUrl);
        } else if (!/^ *$/.test(searchKeyword) && searchKeyword.length) {
          // trigger when searchKeyword is correct and valid, so we can search data
          this.service.goTo(this.localUrl + '/search/' + searchKeyword);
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
    let today: any = this.service.today();

    this.modalTitle = 'Nouvelle dette';
    this.forms.add = this.formBuilder.group({
      name: [null, Validators.required],
      customer: [null, Validators.required],
      fixed_amount: [null, [Validators.required, Validators.min(1)]],
      debt_date: [today, Validators.required],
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
    const formValue = this.forms.add.value;
    formValue.customer_id = this.params.customer_id;
    formValue.currency_id = this.params.currency_id;
    formValue.final_amount = formValue.fixed_amount;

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

  editStockFromExcelFile() {
      const input: any = document.getElementById('debtInput');
      this.imported_debts = [];
      readXlsxFile(input.files[0]).then((rows: any) => {
  
        if (rows?.length) {
          //remove column label: they are first elements
          rows.splice(0, 1);
          //format data to debt model
          rows.every((row: any) => {
  
            if (row?.length != 3) {
              this.service.create_notification('info', 'Votre fichier ne doit contenir que 2 colonnes', true, 10000);
              return false;
            }
            this.params.total_imported_file = rows.length;
  
            if (row[0]) {
              let customer = this.utilService.findCustomerByKeyword(row[0]);
              let currency = this.utilService.findCurrencyByKeyword(row[3]);
              let amount = this.utilService.convertToAnyCurrency(currency.id, row[4], customer.currency_id);
              const debt_item: any = {
                name: row[1],
                commentaire: row[2],
                customer_id: customer.id,
                currency_id: customer.currency_id,
                final_amount: amount,
                fixed_amount: amount,
                debt_date: this.service.today()
              };
  
              this.imported_debts.push(debt_item);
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
      this.service.create_notification('info', 'Editition des dettes de  ' + this.params.total_imported_file + 'clients', true, 10000);
      const formValue = { products: this.imported_debts };
      this.requesting = true;
  
      this.service.put(this.service.getServerUrl() + '/stock/many', formValue).subscribe(
        (res: any) => {
          if (res.success) {
            this.params.total_imported_file = null;
            this.params.editStockViaExcelFileImport = false;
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



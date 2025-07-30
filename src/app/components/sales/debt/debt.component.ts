import { SearchService } from 'src/app/services/base/search.service';
import { Component, OnInit } from '@angular/core';
import { BaseComponent } from 'src/app/shared-module/base.component';
import { FormBuilder, FormGroup, Validators, Form } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { UtilService } from 'src/app/services/config/util.service';
import readXlsxFile from 'read-excel-file';
import { DebtService } from 'src/app/services/finance/debt.service';


@Component({
  selector: 'app-customer-debt',
  templateUrl: './debt.component.html',
  styleUrls: ['./debt.component.css']
})
export class CustomerDebtComponent extends BaseComponent implements OnInit {

  dropdownSettings: any = {};
  imported_debts: any[] = [];

  constructor(
    public service: DebtService,
    public searchService: SearchService,
    public utilService: UtilService,
    private formBuilder: FormBuilder,
    private routeObserver: ActivatedRoute
  ) {
    super(service, 'sales/customer-debt', '', routeObserver);
  }

  ngOnInit() {
    super.ngOnInit();

    this.service.setPageTitle('Dette des Clients');

    this.params.packaging_name = 'Carton';
    // PRODUCT SELECT CONFIG
    this.dropdownSettings = this.utilService.DROPDOWN_SETTINGS;
    this.dropdownSettings.singleSelection = true;
    this.dropdownSettings.closeDropDownOnSelection = true;
    this.dropdownSettings.noDataAvailablePlaceholderText = 'Aucun elément disponible';

    // UNIVERSAL SEARCH
    this.searchService.show = true;
    this.searchService.activeComponent = 'debt';
    this.searchService.searchSubject.subscribe((searchKeyword: string) => {
      if (this.searchService.activeComponent == 'debt') {
        // trigger when searchKeyword is deleted inside input, so we reset origin data
        if (searchKeyword == 'RESET-ORGIN-DATA') {
          this.service.goTo(this.localUrl);
        } else if (!/^ *$/.test(searchKeyword) && searchKeyword.length) {
          // trigger when searchKeyword is correct and valid, so we can search data
          this.service.goTo(this.localUrl + '/search/' + searchKeyword);
        }
      }
    });

    this.routeObserver.data.subscribe((data: any) => {
      if (data?.statut) {
        this.serverAdditionalUrlParam = '/by-status/' + data.statut;
        this.localUrl = ""
        super.ngOnInit();
      }
    });

  }

  initAddForm() {
    this.destroyPreviousForms();
    let today: any = this.service.today();

    this.modalTitle = 'Nouvelle entrée';
    this.forms.add = this.formBuilder.group({
      name: [null, Validators.required],
      customer: [null, Validators.required],
      commentaire: [null],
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


  // MUST ADAPT IT LIKE ADD FORM LATER 

  initEditForm(item: any, index: any) {
    // destroy all previous forms
    this.destroyPreviousForms();
    //set Modal Title Form
    this.modalTitle = "Modification ";
    //save current item
    this.currentItem = item;
    //save current item index in array data from our service
    this.currentIndex = index;
    //init our edit form
    this.forms.edit = this.formBuilder.group({
      name: [item?.name, Validators.required],
      commentaire: [item?.commentaire, [Validators.required]],
      customer: [item?.customer, [Validators.required]],
      fixed_amount: [item?.fixed_amount, [Validators.required, Validators.min(1)]],
      debt_date: [item?.debt_date, Validators.required],
    });
    this.whenSelectingCustomer(item.customer);
    this.service.toggleModal('#modal__form');
  }

  edit() {
    let formValue = this.forms.edit.value;
    formValue.customer_id = formValue.customer.id;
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

  showDebtCommentInModal(order_item: any){
    this.currentItem = order_item;
    this.service.toggleModal('#modal_comment');
  }
}



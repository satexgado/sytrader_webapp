import { BaseComponent } from 'src/app/shared-module/base.component';
import { ActivatedRoute } from '@angular/router';
import { FormBuilder, FormGroup, Validators, Form, FormControl } from '@angular/forms';
import { Component, OnInit } from '@angular/core';
import { CustomerService } from 'src/app/services/sales/customer.service';
import { UtilService } from 'src/app/services/config/util.service';
import { Subject } from 'rxjs';
import { BaseService } from 'src/app/services/base/base.service';

declare var $: any;

@Component({
  selector: 'app-customer-details',
  templateUrl: './customer-details.component.html',
  styleUrls: ['./customer-details.component.css']
})
export class CustomerDetailsComponent extends BaseComponent implements OnInit {
  conversion_currency: any;
  selected_amount: number;
  debt_in_converted_currency: number = 0;
  remaining_debt: number;
  fund_id: number;
  releveSubject = new Subject<any>();
  releveService = new BaseService(`order`);
  showReleve = false;
  constructor(
    public service: CustomerService,
    public utilService: UtilService,
    private formBuilder: FormBuilder,
    private routeObserver: ActivatedRoute
  ) {
    super(service, 'sales/customer', '', routeObserver);
    this.canInitData = false;
    this.canSubscribeToData = false;
    this.canGetBySlug = true;
    // free cache
    this.service.single = null;

  }

  ngOnInit() {
    super.ngOnInit();

    this.releveService.dataSubject.subscribe((data) => {
      if (!data) return;
      this.releveSubject.next(data.data??[]);
    });

    this.service.singleSubject.subscribe((single) => {
      if (!single) return;
      this.releveService.init(this.releveService.getServerUrl()+ '/by-customer/'+single.id, this.getDataAnyway);
    });
  }

  onReloadReleve(){
    this.releveService.init(this.releveService.getServerUrl()+ '/by-customer/'+this.service.single.id, this.getDataAnyway);
  }


  initAddForm() {
    this.modalTitle = 'Nouveau versement';
    this.fund_id = null;
    this.forms.add = this.formBuilder.group({
      currency_id: [this.service.single.currency_id, Validators.required],
      budget: [
        this.service.single.total_debts,
        [Validators.required, Validators.min(1), Validators.max(this.service.single.total_debts)]],
    });
    this.selected_amount = this.service.single.total_debts;

    this.service.toggleModal('#modal__form');
  }

  onSelectPayingCurrency($event: any) {
    let selected_conversion_currency: number = $event?.target?.value || $event;
    if (selected_conversion_currency) {
      if (selected_conversion_currency < 0) {
        selected_conversion_currency = selected_conversion_currency * (-1);
        let caisse = this.utilService.FUNDS_LIST.find(item => item?.id == selected_conversion_currency);
        selected_conversion_currency = caisse.currency_id;
        this.fund_id = caisse.id;
      }
      else {
        this.fund_id = null;
      }
      // recuperation d'infos supplementaires sur la devise selectionnée
      this.conversion_currency = this.utilService.CURRENCIES.find(item => item?.id == selected_conversion_currency);
      //conversion de la dette totale à la nouvelle devise
      this.debt_in_converted_currency = parseFloat(this.utilService.convertToAnyCurrency(this.service.single.currency_id, this.service.single.total_debts, this.conversion_currency.id).toFixed(2));
      //conversion du montant defini par défaut dans le champ de versement
      this.selected_amount = this.debt_in_converted_currency;
      this.convertAmountToSelectedCurrency();
    }
  }

  onSettingAmount($event: any) {
    this.selected_amount = $event?.target?.value
    this.convertAmountToSelectedCurrency(false);
  }

  convertAmountToSelectedCurrency(update_input: boolean = true) {
    if (this.selected_amount && this.conversion_currency) {
      //calcul de la dette restante en monaie initiale de l'achat
      this.remaining_debt = parseFloat(this.utilService.convertToAnyCurrency(this.conversion_currency.id, (this.debt_in_converted_currency - this.selected_amount), this.service.single.currency_id).toFixed(2));
      //update form input with converted amount
      if (update_input) {
        this.forms.add.removeControl('budget');
        this.forms.add.addControl('budget',
          new FormControl(this.debt_in_converted_currency,
            [Validators.required, Validators.min(1), Validators.max(this.debt_in_converted_currency)])
        );
      }
    }
  }

  add() {
    const formValue = this.forms.add.value;
    formValue.customer_id = this.service.single.id;

    if(this.fund_id){
      let caisse = this.utilService.FUNDS_LIST.find(item => item?.id == this.fund_id);
      formValue.currency_id = caisse.currency_id;
      formValue.fund_id = caisse.id;
    }

    //en cas de paiement dans une autre devise
    if (formValue.currency_id != this.service.single.currency_id) {
      //ajout des metadonnées concernant la nouvelle devise utilisée pour payer
      formValue.used_currency_id = formValue.currency_id;
      formValue.amount_in_converted_currency = formValue.budget;
      delete formValue.currency_id;
      //prise en compte du montant payé en monnaie d'achat initiale
      let advanced_amount: number = this.service.single.total_debts - this.remaining_debt;
      if (advanced_amount) {
        formValue.budget = advanced_amount;
      }
      else {
        formValue.budget = this.service.single.total_debts;
      }
    }

    this.requesting = true;

    this.service.post('pay-many', formValue).subscribe(
      (res: any) => {
        if (res.success) {
          this.service.toggleModal('#modal__form');
          this.requesting = false;
          this.service.notify('success', 'paymentDone');
          this.service.getBySlug(this.slug, true)
        } else {
          this.service.notify('error', 'ERROR');
          this.requesting = false;
        }
        this.onReloadReleve();
      },
      (error) => {
        this.service.notify('error', 'serverError');
        this.requesting = false;
      }
    );
  }

  showOrderItemInModal(order_item: any){
    this.currentItem = order_item;
    this.service.toggleModal('#modal_order');
  }

}


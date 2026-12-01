import { BaseComponent } from 'src/app/shared-module/base.component';
import { ActivatedRoute } from '@angular/router';
import { FormBuilder, Validators, FormControl } from '@angular/forms';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { OrderService } from 'src/app/services/sales/order.service';
import { UtilService } from 'src/app/services/config/util.service';
import { SummaryBadge } from 'src/app/shared-module/summary-card/summary-card.component';

declare var $: any;

@Component({
  selector: 'app-order-details',
  templateUrl: './order-details.component.html',
  styleUrls: ['./order-details.component.css']
})
export class OrderDetailsComponent extends BaseComponent implements OnInit {

  /** Format de la date en tête de fiche : sans les secondes. */
  readonly dateFormat = "d MMM y 'à' HH:mm";
  /** Badge de chaque état de commande. */
  readonly statusBadges: { [status: number]: SummaryBadge[] } = {
    18: [{ text: 'En attente', tone: 'warn' }],
    19: [{ text: 'Payé', tone: 'ok' }],
    20: [{ text: 'Annulé', tone: 'mute' }],
    21: [{ text: 'Impayé', tone: 'bad' }],
    23: [{ text: 'Validée', tone: 'info' }],
  };
  conversion_currency: any;
  selected_amount: number;
  debt_in_converted_currency: number = 0;
  remaining_debt: number;
  fund_id: number;
  constructor(
    public service: OrderService,
    public utilService: UtilService,
    private formBuilder: FormBuilder,
    private routeObserver: ActivatedRoute,
    private cdRef: ChangeDetectorRef
  ) {
    super(service, 'sales/order/details', '', routeObserver);
    this.canInitData = false;
    this.canSubscribeToData = false;
    this.canGetById = true;
    // free cache
    this.service.single = null;

  }

  ngOnInit() {
    super.ngOnInit();
  }

  get customerName(): string {
    const customer = this.service.single?.customer;

    return [customer?.first_name, customer?.name].filter((part) => !!part).join(' ');
  }

  /** Le montant dû figure en tête pour l'administrateur et pour qui peut l'encaisser. */
  get showDue(): boolean {
    const order = this.service.single;

    return Number(order?.remaining_debt) > 0 && order.status_id != 20 && (this.profile?.user_type_id == 1 || this.canCollect);
  }

  /**
   * Mêmes comptes qu'ailleurs sur la page : l'administrateur (onglet « Paiements ») pour toute commande ni payée ni
   * annulée, le validateur pour une commande validée (menu « Actions »).
   */
  get canCollect(): boolean {
    const order = this.service.single;
    const type = this.profile?.user_type_id;

    return Number(order?.remaining_debt) > 0 && order.status_id != 19 && order.status_id != 20
      && (type == 1 || (type == 2 && order.status_id == 23));
  }

  get discount(): number {
    const order = this.service.single;

    return this.rounded(Number(order?.fixed_amount) - Number(order?.final_amount)) || 0;
  }

  /** Déjà payé ; sans objet pour une commande annulée ou dont le reste dû n'est pas renseigné. */
  get paid(): number | null {
    const order = this.service.single;
    if (!order || order.status_id == 20 || order.remaining_debt === null || order.remaining_debt === undefined) {
      return null;
    }

    return this.rounded(Number(order.final_amount) - Number(order.remaining_debt));
  }

  private rounded(amount: number): number {
    return Math.round(amount * 100) / 100;
  }

  printTicketBill(block: string, price = true) {
    this.service.hide_notification();
    this.service.ADVANCE_ITEM = null;
    this.service.PRINT_BLOCK = 'GLOBAL_BILL';
    this.service.PRINT_FORMAT = 'TICKET';
    this.service.WITH_PRICE = price;

    setTimeout(() => {
      window.print();
    }, 500);
  }


  printAdvanceTicketBill(advance_item: any, price = true) {
    this.service.hide_notification();
    this.service.ADVANCE_ITEM = advance_item;
    this.service.PRINT_BLOCK = 'ADVANCE_BILL';
    this.service.PRINT_FORMAT = 'TICKET';
    this.service.WITH_PRICE = price;

    setTimeout(() => {
      window.print();
    }, 500);

  }

  printA4Bill(block: string, price = true) {
    this.service.hide_notification();
    this.service.ADVANCE_ITEM = null;
    this.service.PRINT_BLOCK = 'GLOBAL_BILL';
    this.service.PRINT_FORMAT = 'A4';
    this.service.WITH_PRICE = price;

    setTimeout(() => {
      window.print();
    }, 500);
  }

  cancel() {
    this.requesting = true;

    this.service.put(this.service.getServerUrl() + '/cancel/' + this.id).subscribe(
      (res: any) => {
        if (res.success) {
          this.utilService.getProducts();
          this.utilService.getCustomers();
          this.requesting = false;
          this.service.create_notification('success', 'Commande annulée', true, 5000);
          this.service.toggleModal('#cancelModal');
          this.service.getById(this.id, true);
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

  accept() {
    this.requesting = true;

    this.service.put(this.service.getServerUrl() + '/accept/' + this.id).subscribe(
      (res: any) => {
        if (res.success) {
          this.utilService.getProducts();
          this.utilService.getCustomers();
          this.requesting = false;
          this.service.create_notification('success', 'Commande validée', true, 5000);
          this.service.toggleModal('#acceptOrderModal');
          this.service.getById(this.id, true);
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

  setAsDelivered() {
    this.requesting = true;

    this.service.put(this.service.getServerUrl() + '/set-as-delivered/' + this.id).subscribe(
      (res: any) => {
        if (res.success) {
          this.requesting = false;
          this.service.create_notification('success', 'Commande marquée comme livrée', true, 5000);
          this.service.getById(this.id, true);
          this.service.single = res.data;
          this.service.toggleModal('#deliveredModal');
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

  initAddForm() {
    this.destroyPreviousForms();
    this.cdRef.detectChanges();
    this.modalTitle = 'Nouveau versement';
    this.fund_id = null;
    this.forms.add = this.formBuilder.group({
      currency_id: [this.service.single.currency_id, Validators.required],
      advanced_amount: [
        this.service.single.remaining_debt,
        [Validators.required, Validators.min(1), Validators.max(this.service.single.remaining_debt)]],
    });
    this.selected_amount = this.service.single.remaining_debt;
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
      this.debt_in_converted_currency = parseFloat(this.utilService.convertToAnyCurrency(this.service.single.currency_id, this.service.single.remaining_debt, this.conversion_currency.id).toFixed(2));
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
        this.forms.add.removeControl('advanced_amount');
        this.forms.add.addControl('advanced_amount',
          new FormControl(this.debt_in_converted_currency,
            [Validators.required, Validators.min(1), Validators.max(this.debt_in_converted_currency)])
        );
      }


    }
  }

  add() {
    const formValue = this.forms.add.value;
    formValue.order_id = this.id;
    
    if(this.fund_id){
      let caisse = this.utilService.FUNDS_LIST.find(item => item?.id == this.fund_id);
      formValue.currency_id = caisse.currency_id;
      formValue.fund_id = caisse.id;
    }

    //en cas de paiement dans une autre devise
    if (formValue.currency_id != this.service.single.currency_id) {
      //ajout des metadonnées concernant la nouvelle devise utilisée pour payer
      formValue.used_currency_id = formValue.currency_id;
      formValue.amount_in_converted_currency = formValue.advanced_amount;
      delete formValue.currency_id;
      //prise en compte du montant payé en monnaie d'achat initiale
      let advanced_amount: number = this.service.single.remaining_debt - this.remaining_debt;
      if (advanced_amount) {
        formValue.advanced_amount = advanced_amount;
      }
      else {
        formValue.advanced_amount = this.service.single.remaining_debt;
      }
    }
    
    this.requesting = true;

    this.service.post('payment', formValue).subscribe(
      (res: any) => {
        if (res.success) {
          this.service.toggleModal('#modal__form');
          this.requesting = false;
          this.service.notify('success', 'paymentDone');
          this.utilService.getCurrencies();
          this.utilService.getCustomers();
          this.service.getById(this.id, true);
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

  initEditForm(item: any) {
    this.currentItem = item;
    this.destroyPreviousForms();
    this.cdRef.detectChanges();
    //set Modal Title Form
    this.modalTitle = "Modification d'un versement";
    //init our edit form
    this.forms.edit = this.formBuilder.group({
      advanced_amount: [
        this.currentItem.advanced_amount,
        [Validators.required, Validators.min(1), Validators.max(this.service.single.remaining_debt)]
      ]
    });
    this.service.toggleModal('#modal__form');
  }

  edit() {
    let formValue = this.forms.edit.value;
    formValue.order_id = this.id;
    this.requesting = true;
    this.service
      .put('payment/' + this.currentItem.id, formValue)
      .subscribe(
        (res: any) => {
          if (res.success) {
            this.service.toggleModal('#modal__form');
            this.requesting = false;
            this.service.notify('success', 'paymentDone');
            this.service.getById(this.id, true);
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

  private destroyPreviousForms() {
    this.forms.add = null;
    this.forms.edit = null;
    this.conversion_currency=null
    this.selected_amount = 0;
    this.debt_in_converted_currency = 0;
    this.remaining_debt=0;
  }

}



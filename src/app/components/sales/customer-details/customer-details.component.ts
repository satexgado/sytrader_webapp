import { BaseComponent } from 'src/app/shared-module/base.component';
import { ActivatedRoute } from '@angular/router';
import { FormBuilder, FormGroup, Validators, Form, FormControl } from '@angular/forms';
import { Component, OnInit } from '@angular/core';
import { CustomerService } from 'src/app/services/sales/customer.service';
import { UtilService } from 'src/app/services/config/util.service';
import { Subject } from 'rxjs';
import { BaseService } from 'src/app/services/base/base.service';
import { ExcelService } from 'src/app/services/base/excel.service';
import { DatePipe } from '@angular/common';
import { MoneyPipe } from 'src/app/pipes/money.pipe';
import { relativeTimeThreshold } from 'moment';

declare var $: any;

@Component({
  selector: 'app-customer-details',
  templateUrl: './customer-details.component.html',
  styleUrls: ['./customer-details.component.css'],
  providers: [DatePipe,MoneyPipe] // Add to providers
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
  totalPrice: number = 0;
  totalDebt: number = 0;
  totalPay: number = 0;
  constructor(
    private excelService: ExcelService,
    public service: CustomerService,
    public utilService: UtilService,
    private formBuilder: FormBuilder,
    private datePipe: DatePipe,
    private moneyPipe: MoneyPipe,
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
      this.totalPrice = this.sumColumnSafe(data.data??[], 'final_amount');
      this.totalPay = this.sumColumnSafe(data.data.flatMap(releve=>releve.payments)??[], 'advanced_amount');
      this.totalDebt = this.sumColumnSafe(data.data??[], 'remaining_debt');
    });

    this.service.singleSubject.subscribe((single) => {
      if (!single) return;
      this.releveService.init(this.releveService.getServerUrl()+ '/by-customer/'+single.id, this.getDataAnyway);
    });
  }

  onReloadReleve(){
    this.releveService.init(this.releveService.getServerUrl()+ '/by-customer/'+this.service.single.id, this.getDataAnyway);
  }

  getSortedPayments(releves:any[]) {
    return releves
      .map(releve => 
        releve.payments.map(payment => ({
          ...payment,
          releveId: releve.id,
          releveFinalAmount: releve.final_amount,
          releveDate: releve.created_at,
          releveDebt: releve.remaining_debt,
          currencySymbol: releve?.currency?.symbol
        })))
      .flat()
      .sort((a, b) => 
        new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
      );
  }

  getSortedPayments3(releves:any[]) {
    return releves
      .map(releve => {
        // 1. Sort payments by date within each releve
        const sorted = [...releve.payments].sort((a, b) => 
          new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
        );

        if(sorted.length === 0) {
          return [
            {
              advanced_amount: 0,
              created_at: releve.created_at,
              releveId: releve.id,
              remaining: releve.final_amount,
              releveFinalAmount: releve.final_amount,
              releveDate: releve.created_at,
              currencySymbol: releve?.currency?.symbol
            }
          ];
        };
        
        // 2. Calculate remaining amounts
        let cumulative = 0;
        return sorted.map(payment => {
          cumulative += payment.advanced_amount;
          return {
            ...payment,
            remaining: payment.remaining_amount,
            releveId: releve.id,
            releveFinalAmount: releve.final_amount,
            releveDate: releve.created_at,
            currencySymbol: releve?.currency?.symbol
          };
        });
      })
      .flat()
      // 3. Global sort by payment date
      .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
  }

  getSortedPayments2(releves:any[]) {
    let solde = 0;
    
    const finalEntries: PaymentEntry[] = [];

    let entryToCheck = releves
    .filter(releve => releve.status_id != 18)
  .map(releve => {

    const sortedPayments = [...releve.payments].sort((a, b) => 
      new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
    );

    const entries: PaymentEntry[] = [];
    

    // Group payments by date
    const paymentGroups = sortedPayments.reduce((acc, payment) => {
      const paymentDate = new Date(payment.created_at).toISOString().split('T')[0];
      acc[paymentDate] = (acc[paymentDate] || 0) + Number(payment.advanced_amount);
      return acc;
    }, {} as Record<string, number>);

    // Process grouped payments
    Object.entries(paymentGroups)
      .sort(([a], [b]) => new Date(a).getTime() - new Date(b).getTime())
      .forEach(([dateStr, amount]) => {
        const paymentDate = new Date(dateStr);

        entries.push({
          date: paymentDate,
          montant: 0,
          reglement: Number(amount),
          solde: 0
        });
      });

    // Handle releve date entry
    const releveDate = new Date(releve.created_at);
    const releveDateStr = releveDate.toISOString().split('T')[0];
    const existingEntry = entries.find(e => 
      new Date(e.date).toISOString().split('T')[0] === releveDateStr
    );

    entries.push({
      date: releveDate,
      montant: Number(releve.final_amount),
      reglement: 0,
      solde: 0
    });

    return entries;
  })
  .flat()
  .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())

  // Group payments by date
  const paymentGroups = entryToCheck.reduce((acc, payment) => {
    const paymentDate = new Date(payment.date).toISOString().split('T')[0];
    
    // Initialiser l'objet pour cette date s'il n'existe pas encore
    if (!acc[paymentDate]) {
      acc[paymentDate] = { montant: 0, reglement: 0, solde: 0 };
    }
    
    // Additionner les montants et règlements
    acc[paymentDate].montant += payment.montant;
    acc[paymentDate].reglement += payment.reglement;
    
    // Calculer le solde global (ou par date, selon ta logique)
    solde += payment.montant - payment.reglement;
    acc[paymentDate].solde = solde;
    
    return acc;
  }, {} as Record<string, { montant: number; reglement: number; solde: number }>);
  

  // Process grouped payments
  Object.entries(paymentGroups)
    .sort(([a], [b]) => new Date(a).getTime() - new Date(b).getTime())
    .forEach(([dateStr, amount]) => {
      const paymentDate = new Date(dateStr);

      finalEntries.push({
        date: paymentDate,
        montant: amount['montant'],
        reglement: amount['reglement'],
        solde: amount['solde']
      });
    });
    return finalEntries;
  }

  getSortedPayments4(releves: any[]) {
  let solde = 0;
  
  // 1. Filtrer et traiter les relevés
  const allEntries = releves
    .filter(releve => releve.status_id != 18)
    .flatMap(releve => {
      const sortedPayments = [...releve.payments].sort((a, b) => 
        new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
      );

      // 2. Créer l'entrée pour le relevé
      const releveEntry = {
        date: releve.created_at,
        montant: Number(releve.final_amount),
        reglement: 0,
        solde: 0
      };

      // 3. Créer les entrées pour les paiements
      const paymentsEntries = sortedPayments.map(payment => ({
        date: payment.created_at,
        montant: 0,
        reglement: Number(payment.advanced_amount),
        solde: 0 // Solde temporaire
      }));

      
      // 4. Combiner paiements + relevé
      return [...paymentsEntries, releveEntry];
    })
    // 5. Trier toutes les entrées par date
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  // 6. Calculer le solde progressif
  return allEntries.map(entry => {
    solde += entry.montant - entry.reglement;
    return { ...entry, solde };
  });
}

  exportReleve(releves:any[]) {
    const exportData = this.getSortedPayments4(releves).map(payment => ({
      'DATE': `${this.datePipe.transform(payment.date, 'shortDate')}`,
      'MONTANT CREDIT': payment.montant>0 ? payment.montant : '',
      'MONTANT VERSEMENT': payment.reglement>0 ? payment.reglement : '',
      'BALANCE': payment.solde>0 ? payment.solde : '',
    }));
    this.excelService.exportReleveToExcel(exportData, `releve_client_${this.service?.single?.first_name}_${this.service?.single?.name}`);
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

  getTotalPrice(orders): number {
    return orders.reduce((total, order) => total + order.final_amount, 0);
  }

  
  sumColumnSafe<T>(array: T[], key: keyof T): number {
    return array.reduce((acc: number, current: T) => {
      const rawValue = current[key];
      let numericValue: number;
  
      if (typeof rawValue === 'string') {
        // Conversion explicite pour les chaînes
        numericValue = parseFloat(rawValue.replace(',', '.')); // Gère les formats internationaux
      } else {
        numericValue = Number(rawValue);
      }
  
      // Vérification finale
      return acc + (isFinite(numericValue) ? numericValue : 0);
    }, 0);
  }
}



interface PaymentEntry {
  date: string | Date;
  montant: number;
  reglement: number;
  solde: number;
}


import { SearchService } from 'src/app/services/base/search.service';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { BaseComponent } from 'src/app/shared-module/base.component';
import { FormBuilder, FormGroup, Validators, Form } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { UtilService } from 'src/app/services/config/util.service';
import { CashflowService } from 'src/app/services/finance/cashflow.service';
import { FundService } from 'src/app/services/finance/fund.service';
import { Subject } from 'rxjs';
import { BaseService } from 'src/app/services/base/base.service';
import { CurrencyService } from 'src/app/services/config/currency.service';

@Component({
  selector: 'app-cashflow',
  templateUrl: './cashflow.component.html',
  styleUrls: ['./cashflow.component.css']
})
export class CashflowComponent extends BaseComponent implements OnInit {
  CASHFLOW: any;
  currencySubject = new Subject<any>();
  currencyService = new CurrencyService();
  
  constructor(
    public service: FundService,
    public cashflowService: CashflowService,
    public searchService: SearchService,
    public utilService: UtilService,
    private formBuilder: FormBuilder,
    private routeObserver: ActivatedRoute,
    private cdRef: ChangeDetectorRef
  ) {
    super(service, 'finance/cashflow', '', routeObserver);
  }

  ngOnInit() {
    this.canInitData = false;
    super.ngOnInit();
    this.service.setPageTitle('Trésorerie');

    this.service.getAllCashFlow();
    // UNIVERSAL SEARCH
    this.searchService.show = false;

    //GET CASHFLOW (TRESORERIE) BALANCE AND SUBSCRIBE
    this.cashflowService.init();
    this.cashflowService.dataSource.subscribe(
      (res: any) => {
        if (res?.in_gmd) {
          this.CASHFLOW = res;
        }
      }
    );

    this.currencyService.getAllCashFlow();
  }


  initAddForm() {
    this.destroyPreviousForms();
    this.cdRef.detectChanges();
    this.modalTitle = 'Nouvelle caisse';
    this.forms.add = this.formBuilder.group({
      name: [null, Validators.required],
      currency_id: [null, Validators.required]
    });
    this.service.toggleModal('#modal__form');
  }

  add() {
    const formValue = this.forms.add.value;
    this.requesting = true;

    this.service.post(this.service.getServerUrl(), formValue).subscribe(
      (res: any) => {
        if (res.success) {
          this.service.add(res.data);
          this.service.notify('success', 'SUCCESS');
          this.forms.add.reset();
          this.requesting = false;
          //UPDATE FUND LIST USED ELSEWHERE
          this.utilService.getFundList();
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

  initEditForm(item: any, index: number) {
    this.currentItem = item;
    this.currentIndex = index;
    this.destroyPreviousForms();
    this.cdRef.detectChanges();
    //set Modal Title Form
    this.modalTitle = 'Modification d\'une caisse';
    //init our edit form
    this.forms.edit = this.formBuilder.group({
      name: [item.name, Validators.required],
      currency_id: [item.currency_id, Validators.required]
    });
    this.service.toggleModal('#modal__form');
  }

  edit() {
    let formValue = this.forms.edit.value;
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
            //UPDATE FUND LIST USED ELSEWHERE
            this.utilService.getFundList();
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
  }


}



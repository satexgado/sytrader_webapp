import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { BaseComponent } from 'src/app/shared-module/base.component';
import { ActivatedRoute } from '@angular/router';
import { Subscription } from 'rxjs';
import { take } from 'rxjs/operators';
import { HomeService } from 'src/app/services/base/home.service';
import { SearchService } from 'src/app/services/base/search.service';
import { UtilService } from 'src/app/services/config/util.service';
import { BarItem } from 'src/app/shared-module/bar-list/bar-list.component';

@Component({
  selector: 'app-expense-dashboard',
  templateUrl: './expense-dashboard.component.html',
  styleUrls: ['./expense-dashboard.component.css']
})
export class ExpenseDashboardComponent extends BaseComponent implements OnInit, OnDestroy {

  EXPENSE_TOTAL: any;
  /** Dépenses par catégorie, séparées par devise. */
  byCategory: { XOF: BarItem[], GMD: BarItem[] } = { XOF: [], GMD: [] };
  currency: 'XOF' | 'GMD' = 'XOF';
  readonly currencies: Array<'XOF' | 'GMD'> = ['XOF', 'GMD'];

  loader = {
    loadError: false,
    retry: () => {
      this.loader.loadError = false;
      this.submit_expense_grouped_form();
      this.submit_expense_total_form();
    },
  };
  private currencySubscription: Subscription;

  constructor(
    public service: HomeService,
    protected formBuilder: FormBuilder,
    public routeObserver: ActivatedRoute,
    private searchService: SearchService,
    private utilService: UtilService
  ) {
    super(service, '', '', routeObserver);
    this.canInitData = false;
    this.canInitPaginate = false;
    this.canSubscribeToData = false;
  }


  ngOnInit() {
    super.ngOnInit();
    this.service.setPageTitle('Tableau de bord des dépenses');
    this.searchService.show = false;

    // S'ouvre sur la devise de la boutique.
    this.currencySubscription = this.utilService.defaultCurrency.pipe(take(1)).subscribe((id: number) => {
      this.currency = id == 6 ? 'GMD' : 'XOF';
    });

    // INIT FILTERS FORM THEN INIT DATA INSIDE
    let current_date: any = new Date();
    this.params.start_date = current_date.getFullYear() + '-01-01';
    this.params.end_date = current_date.getFullYear() + '-12-31';

    this.init_expense_grouped_form();
    this.init_expense_total_form();
  }

  ngOnDestroy() {
    if (this.currencySubscription) this.currencySubscription.unsubscribe();
  }

  init_expense_grouped_form() {
    this.forms.grouped = this.formBuilder.group({
      start_date: [this.params.start_date, [Validators.required]],
      end_date: [this.params.end_date, Validators.required]
    });

    //init data
    this.get_expense_grouped(this.params.start_date, this.params.end_date);

  }

  init_expense_total_form() {
    this.forms.total = this.formBuilder.group({
      start_date: [this.params.start_date, [Validators.required]],
      end_date: [this.params.end_date, Validators.required]
    });

    //init data
    this.get_expense_total(this.params.start_date, this.params.end_date);
  }

  submit_expense_grouped_form() {
    const formValue = this.forms.grouped.value;
    this.get_expense_grouped(formValue.start_date, formValue.end_date);
  }

  submit_expense_total_form() {
    const formValue = this.forms.total.value;
    this.get_expense_total(formValue.start_date, formValue.end_date);
  }

  get_expense_grouped(start_date: string, end_date: string) {
    this.requestings.grouped = true;
    this.service.get('dashboard/expense-grouped-by-category/' + start_date + '/' + end_date).subscribe(
      (res: any) => {
        this.byCategory = {
          XOF: this.bars(res?.data?.in_xof),
          GMD: this.bars(res?.data?.in_gmd),
        };
        this.requestings.grouped = false;
      },
      () => {
        this.requestings.grouped = false;
        this.loader.loadError = true;
      }
    );
  }

  get_expense_total(start_date: string, end_date: string) {
    this.requestings.total = true;
    this.service.get('dashboard/total-expense-within-a-period/' + start_date + '/' + end_date).subscribe(
      (res: any) => {
        this.EXPENSE_TOTAL = res?.data;
        this.requestings.total = false;
      },
      () => {
        this.requestings.total = false;
        this.loader.loadError = true;
      }
    );
  }

  private bars(items: any[]): BarItem[] {
    return (items || []).map((item) => ({ label: item.category?.name || 'Sans catégorie', value: item.total }));
  }

}

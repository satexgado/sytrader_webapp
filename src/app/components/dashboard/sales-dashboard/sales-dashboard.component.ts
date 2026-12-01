import { FormBuilder, Validators } from '@angular/forms';
import { BaseComponent } from 'src/app/shared-module/base.component';
import { ActivatedRoute } from '@angular/router';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';
import { take } from 'rxjs/operators';
import { HomeService } from 'src/app/services/base/home.service';
import { UtilService } from 'src/app/services/config/util.service';

declare var Chart: any;

type Period = 'daily' | 'monthly' | 'yearly';

@Component({
  selector: 'app-sales-dashboard',
  templateUrl: './sales-dashboard.component.html',
  styleUrls: ['./sales-dashboard.component.css']
})
export class SalesDashboardComponent extends BaseComponent implements OnInit, OnDestroy {

  months: any[];
  years: any[];
  current_month: any;
  current_year: number;

  charts: { daily?: any, monthly?: any, yearly?: any } = {};
  /** Aucune vente sur la période affichée : un message remplace le graphique. */
  empty: { daily?: boolean, monthly?: boolean, yearly?: boolean } = {};
  /** Période et devise de ce qui est affiché (les listes peuvent avoir changé depuis). */
  shown: any = {};

  loader = {
    loadError: false,
    retry: () => this.loadAll(),
  };
  private currencySubscription: Subscription;

  constructor(
    public service: HomeService,
    public utilService: UtilService,
    private formBuilder: FormBuilder,
    private routeObserver: ActivatedRoute
  ) {
    super(service, '', '', routeObserver);
    this.canInitData = false;
    this.canSubscribeToData = false;
  }

  ngOnInit() {
    super.ngOnInit();
    this.service.setPageTitle('Tableau de bord des ventes');

    this.months = this.service.monthInHumanLang();
    this.years = this.service.yearFromNowOn(2021);
    this.current_year = this.service.dateInfo(new Date()).year;
    this.current_month = this.service.dateInfo(new Date()).month;

    this.init_daily_form();
    this.init_monthly_form();
    this.init_yearly_form();
    this.shown = { month: this.current_month, dailyYear: this.current_year, year: this.current_year, startYear: this.current_year - 1, endYear: this.current_year };
    this.requestings.daily = this.requestings.monthly = this.requestings.yearly = true;

    // S'ouvre sur la devise de la boutique quand le tableau la propose (FCFA ou GMD).
    this.currencySubscription = this.utilService.defaultCurrency.pipe(take(1)).subscribe((id: number) => {
      if (id == 5 || id == 6) {
        [this.forms.daily, this.forms.monthly, this.forms.yearly].forEach((form) => form.patchValue({ currency_id: id }));
      }
      this.loadAll();
    });
  }

  ngOnDestroy() {
    if (this.currencySubscription) this.currencySubscription.unsubscribe();
    Object.keys(this.charts).forEach((period) => this.charts[period]?.destroy());
  }

  loadAll() {
    this.loader.loadError = false;
    this.filter_daily();
    this.filter_monthly();
    this.filter_yearly();
  }

  init_daily_form() {
    this.forms.daily = this.formBuilder.group({
      currency_id: [6, Validators.required],
      year: [this.current_year, Validators.required],
      month: [this.current_month, Validators.required]
    });
  }

  filter_daily() {
    const formValue = this.forms.daily.value;
    this.current_month = formValue.month;
    this.shown = { ...this.shown, month: formValue.month, dailyYear: formValue.year };
    this.load('daily', 'daily-along-a-month/' + formValue.year + '/' + formValue.month + '/' + formValue.currency_id,
      'day', formValue.currency_id);
  }

  init_monthly_form() {
    this.forms.monthly = this.formBuilder.group({
      currency_id: [6, Validators.required],
      year: [this.current_year, Validators.required]
    });
  }

  filter_monthly() {
    const formValue = this.forms.monthly.value;
    this.shown = { ...this.shown, year: formValue.year };
    this.load('monthly', 'monthly-along-a-year/' + formValue.year + '/' + formValue.currency_id, 'month', formValue.currency_id);
  }

  init_yearly_form() {
    this.forms.yearly = this.formBuilder.group({
      currency_id: [6, Validators.required],
      start_year: [this.current_year - 1, Validators.required],
      end_year: [this.current_year, Validators.required]
    });
  }

  filter_yearly() {
    const formValue = this.forms.yearly.value;
    this.shown = { ...this.shown, startYear: formValue.start_year, endYear: formValue.end_year };
    this.load('yearly', 'yearly-along-years/' + formValue.start_year + '/' + formValue.end_year + '/' + formValue.currency_id,
      'year', formValue.currency_id);
  }

  private load(period: Period, path: string, labelKey: string, currencyId: number) {
    if (this.charts[period]) {
      this.charts[period].destroy();
      this.charts[period] = null;
    }
    this.empty[period] = false;
    this.requestings[period] = true;
    this.service.get('dashboard/sales/' + path).subscribe(
      (res: any) => {
        const items: any[] = res?.data || [];
        const values = items.map((item) => Number(item.value) || 0);
        this.requestings[period] = false;
        this.empty[period] = !values.some((value) => value !== 0);
        if (!this.empty[period]) {
          this.charts[period] = this.draw(period + '_income', items.map((item) => item[labelKey]), values,
            currencyId == 5 ? 'XOF' : 'GMD');
        }
      },
      () => {
        this.requestings[period] = false;
        this.loader.loadError = true;
      }
    );
  }

  /** Colonnes d'une seule couleur, axe depuis zéro, montants lisibles. */
  private draw(canvas: string, labels: any[], values: number[], currency: string) {
    const format = (value: number, options: any = {}) => new Intl.NumberFormat('fr-FR', options).format(value);

    return new Chart(document.getElementById(canvas), {
      type: 'bar',
      data: {
        labels,
        datasets: [{
          label: 'Montant encaissé',
          data: values,
          backgroundColor: '#1d4ed8',
          borderRadius: 4,
          maxBarThickness: 24,
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: { callbacks: { label: (context: any) => format(context.parsed.y) + ' ' + currency } },
        },
        scales: {
          x: { grid: { display: false }, ticks: { color: '#475467' } },
          y: {
            beginAtZero: true,
            grid: { color: '#eaecf0' },
            border: { display: false },
            ticks: { color: '#475467', callback: (value: number) => format(value, { notation: 'compact' }) },
          },
        },
      }
    });
  }
}

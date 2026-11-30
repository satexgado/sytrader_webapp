import { FormBuilder, Validators } from '@angular/forms';
import { BaseComponent } from 'src/app/shared-module/base.component';
import { ActivatedRoute } from '@angular/router';
import { Component, OnInit } from '@angular/core';
import { HomeService } from 'src/app/services/base/home.service';
import { UtilService } from 'src/app/services/config/util.service';

declare var Chart: any;

@Component({
  selector: 'app-sales-dashboard',
  templateUrl: './sales-dashboard.component.html',
  styleUrls: ['./sales-dashboard.component.css']
})
export class SalesDashboardComponent extends BaseComponent implements OnInit {


  months: any[];
  years: any[];
  days: number[] = [];
  daily_ca: number[] = [];

  today: Date = new Date();
  current_month: any;
  current_year: number;

  DAILY_INCOMES: any[] = [];
  MONTHLY_INCOMES: any[] = [];
  YEARLY_INCOMES: any[] = [];

  daily_chart: any;
  monthly_chart: any;
  yearly_chart: any;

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
    this.params.start_year = this.current_year - 1;
    this.params.start_year = this.current_year;

    this.init_daily_form();
    this.init_monthly_form();
    this.init_yearly_form();
    this.params.currency_id = 6;
    this.get_daily_income_along_a_month(this.current_year, this.current_month);
    this.get_monthly_income_along_a_year(this.current_year);
    this.get_yearly_income_along_a_years(this.current_year - 1, this.current_year)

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
    this.params.currency_id = formValue.currency_id;
    this.get_daily_income_along_a_month(formValue.year, formValue.month);
  }

  get_daily_income_along_a_month(year: number, month: number) {
    //DESTROY CHART FIRSTLY
    if (this.daily_chart) this.daily_chart.destroy();
    this.requestings.daily = true;
    this.service.get('dashboard/sales/daily-along-a-month/' + year + '/' + month + '/' + this.params.currency_id).subscribe(
      (res: any) => {
        this.DAILY_INCOMES = res?.data;
        this.dailyIncomeChart()
        this.requestings.daily = false;
      }
    );
  }


  private dailyIncomeChart() {
    const labels: any[] = this.service.get_array_key_values(JSON.parse(JSON.stringify(this.DAILY_INCOMES)), 'day');
    const values: any[] = [];
    this.DAILY_INCOMES.forEach((item: any) => {
      values.push(item.value || 0);
    });

    const data = {
      labels: labels,
      datasets: [{
        label: 'Ventes en '+this.get_currency_name_by_id(),
        backgroundColor: 'rgba(30, 58, 138, 0.8)',
        borderColor: 'rgb(30, 58, 138)',
        data: values,
      }]
    };

    const config = {
      type: 'bar',
      data: data,
      options: {}
    };

    this.daily_chart = new Chart(
      document.getElementById('daily_income'),
      config
    );
  }


  init_monthly_form() {
    this.forms.monthly = this.formBuilder.group({
      currency_id: [6, Validators.required],
      year: [this.current_year, Validators.required]
    });

  }

  filter_monthly() {
    const formValue = this.forms.monthly.value;
    this.current_year = formValue.year;
    this.params.currency_id = formValue.currency_id;
    this.get_monthly_income_along_a_year(formValue.year);
  }

  get_monthly_income_along_a_year(year: number) {
    //DESTROY CHART FIRSTLY
    if (this.monthly_chart) this.monthly_chart.destroy();
    this.requestings.monthly = true;
    this.service.get('dashboard/sales/monthly-along-a-year/' + year + '/' + this.params.currency_id).subscribe(
      (res: any) => {
        this.MONTHLY_INCOMES = res?.data;
        this.monthlyIncomeChart()
        this.requestings.monthly = false;
      }
    );
  }

  private monthlyIncomeChart() {
    const labels: any[] = this.service.get_array_key_values(JSON.parse(JSON.stringify(this.MONTHLY_INCOMES)), 'month');
    const values: any[] = [];
    this.MONTHLY_INCOMES.forEach((item: any) => {
      values.push(item.value || 0);
    });

    const data = {
      labels: labels,
      datasets: [{
        label: 'Ventes en '+this.get_currency_name_by_id(),
        backgroundColor: 'rgba(30, 58, 138, 0.8)',
        borderColor: 'rgb(30, 58, 138)',
        data: values,
      }]
    };

    const config = {
      type: 'bar',
      data: data,
      options: {}
    };

    this.monthly_chart = new Chart(
      document.getElementById('monthly_income'),
      config
    );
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
    this.params.start_year = formValue.start_year;
    this.params.end_year = formValue.end_year;
    this.params.currency_id = formValue.currency_id;
    this.get_yearly_income_along_a_years(formValue.start_year, formValue.end_year);
  }

  get_yearly_income_along_a_years(start_year: number, end_year: number) {
    //DESTROY CHART FIRSTLY
    if (this.yearly_chart) this.yearly_chart.destroy();
    this.requestings.yearly = true;
    this.service.get('dashboard/sales/yearly-along-years/' + start_year + '/' + end_year + '/' + this.params.currency_id).subscribe(
      (res: any) => {
        this.YEARLY_INCOMES = res?.data;
        this.yearlyIncomeChart()
        this.requestings.yearly = false;
      }
    );
  }

  private yearlyIncomeChart() {

    const labels: any[] = this.service.get_array_key_values(JSON.parse(JSON.stringify(this.YEARLY_INCOMES)), 'year');
    const values: any[] = [];
    this.YEARLY_INCOMES.forEach((item: any) => {
      values.push(item.value || 0);
    });

    const data = {
      labels: labels,
      datasets: [{
        label: 'Ventes en '+this.get_currency_name_by_id(),
        backgroundColor: 'rgba(30, 58, 138, 0.8)',
        borderColor: 'rgb(30, 58, 138)',
        data: values,
      }]
    };

    const config = {
      type: 'bar',
      data: data,
      options: {}
    };

    this.yearly_chart = new Chart(
      document.getElementById('yearly_income'),
      config
    );
  }

  private get_currency_name_by_id() {

    if (this.params.currency_id == 5) {
      return 'FCFA';
    }
    else {
      return 'GMD';
    }
  }


}







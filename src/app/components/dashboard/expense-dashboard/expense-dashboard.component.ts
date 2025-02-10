import { Component, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { BaseComponent } from 'src/app/shared-module/base.component';
import { ActivatedRoute } from '@angular/router';
import { HomeService } from 'src/app/services/base/home.service';
import { SearchService } from 'src/app/services/base/search.service';
import { packageQuantityOnTotalProductPipe } from 'src/app/pipes/package-quantity-on-total-product.pipe';

declare var $: any;
declare var Chart: any;

@Component({
  selector: 'app-expense-dashboard',
  templateUrl: './expense-dashboard.component.html',
  styleUrls: ['./expense-dashboard.component.css']
})
export class ExpenseDashboardComponent extends BaseComponent implements OnInit {

  EXPENSE_GROUPED_BY_CATEGORY: any;
  EXPENSE_TOTAL: any;
  expense_grouped_chart_for_xof: any;
  expense_grouped_chart_for_gmd: any;
  expense_total_chart: any;

  months: any[];
  years: any[];
  current_year: number;
  current_month: number;

  constructor(
    public service: HomeService,
    protected formBuilder: FormBuilder,
    public routeObserver: ActivatedRoute,
    public colisagePipe: packageQuantityOnTotalProductPipe,
    private searchService: SearchService
  ) {
    super(service, '', '', routeObserver);
    this.canInitData = false;
    this.canInitPaginate = false;
    this.canSubscribeToData = false;
  }


  ngOnInit() {
    super.ngOnInit();
    this.service.setPageTitle('Dépenses Dasboard');
    this.searchService.show = false;

    // INIT FILTERS FORM THEN INIT DATA INSIDE
    let current_date: any = new Date();
    this.params.start_date = current_date.getFullYear() + '-01-01';
    this.params.end_date = current_date.getFullYear() + '-12-31';

    this.init_expense_grouped_form();
    this.init_expense_total_form();
  }

  init_expense_grouped_form() {
    // this.months = this.service.monthInHumanLang();
    // this.years = this.service.yearFromNowOn(2022);
    // this.current_year = this.service.dateInfo(new Date()).year;
    // this.current_month = this.service.dateInfo(new Date()).month;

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
    //DESTROY CHART FIRSTLY
    if (this.expense_grouped_chart_for_gmd) this.expense_grouped_chart_for_gmd.destroy();
    if (this.expense_grouped_chart_for_xof) this.expense_grouped_chart_for_xof.destroy();
    this.requestings.grouped = true;
    this.service.get('dashboard/expense-grouped-by-category/' + start_date + '/' + end_date).subscribe(
      (res: any) => {
        this.EXPENSE_GROUPED_BY_CATEGORY = res?.data;
        this.create_expense_grouped_chart()
        this.requestings.grouped = false;
      }
    );
  }

  get_expense_total(start_date: string, end_date: string) {
    //DESTROY CHART FIRSTLY
    if (this.expense_total_chart) this.expense_total_chart.destroy();

    this.requestings.total = true;
    this.service.get('dashboard/total-expense-within-a-period/' + start_date + '/' + end_date).subscribe(
      (res: any) => {
        this.EXPENSE_TOTAL = res?.data;
        this.create_expense_total_chart()
        this.requestings.total = false;
      }
    );
  }



  private create_expense_grouped_chart() {
    const labels_for_xof: any[] = [];
    const values_for_xof: any[] = [];
    const labels_for_gmd: any[] = [];
    const values_for_gmd: any[] = [];

    // EXTRACT AND FORMAT DATA FOR XOF CHART
    if (this.EXPENSE_GROUPED_BY_CATEGORY.in_xof?.length) {
      this.EXPENSE_GROUPED_BY_CATEGORY.in_xof.forEach((item: any) => {
        labels_for_xof.push(item.category.name);
        values_for_xof.push(item.total);
      });
    }

    // EXTRACT AND FORMAT DATA FOR GMD CHART
    if (this.EXPENSE_GROUPED_BY_CATEGORY.in_gmd?.length) {
      this.EXPENSE_GROUPED_BY_CATEGORY.in_gmd.forEach((item: any) => {
        labels_for_gmd.push(item.category.name);
        values_for_gmd.push(item.total);
      });
    }


    const data_for_xof: any = {
      labels: labels_for_xof,
      datasets: [{
        label: 'Montant',
        data: values_for_xof,
        backgroundColor: this.service.bg_for_pie_chart(),
        hoverOffset: 4
      }]
    };
    const data_for_gmd: any = {
      labels: labels_for_gmd,
      datasets: [{
        label: 'Montant',
        data: values_for_gmd,
        backgroundColor: this.service.bg_for_pie_chart(),
        hoverOffset: 4
      }]
    };

    const config_for_xof: any = {
      type: 'pie',
      data: data_for_xof,
      options: {
        responsive: true
      },
    };

    const config_for_gmd: any = {
      type: 'pie',
      data: data_for_gmd,
      options: {
        responsive: true
      },
    };

    this.expense_grouped_chart_for_gmd = new Chart(
      document.getElementById('expense_grouped_chart_for_gmd'),
      config_for_gmd
    );

    this.expense_grouped_chart_for_xof = new Chart(
      document.getElementById('expense_grouped_chart_for_xof'),
      config_for_xof
    );

  }

  private create_expense_total_chart() {
    const labels: any[] = ['Total des dépenses en GMD', 'Total des dépenses en FCFA'];
    const values: any[] = [this.EXPENSE_TOTAL.in_gmd, this.EXPENSE_TOTAL.in_xof];

    const data: any = {
      labels: labels,
      datasets: [{
        label: 'Montant',
        data: values,
        backgroundColor: ['rgb(238, 50, 50)', 'rgb(102, 16, 242)'],
        hoverOffset: 4
      }]
    };

    const config: any = {
      type: 'pie',
      data: data,
      options: {
        responsive: true
      },
    };

    this.expense_total_chart = new Chart(
      document.getElementById('expense_total_chart'),
      config
    );

  }

}


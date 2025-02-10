import { Component, OnInit, ViewChild } from '@angular/core';
import { BaseComponent } from 'src/app/shared-module/base.component';
import { FormBuilder } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { HomeService } from 'src/app/services/base/home.service';
import { SearchService } from 'src/app/services/base/search.service';
import { packageQuantityOnTotalProductPipe } from 'src/app/pipes/package-quantity-on-total-product.pipe';

declare var $: any;
declare var Chart: any;

@Component({
  selector: 'app-debt-dashboard',
  templateUrl: './debt-dashboard.component.html',
  styleUrls: ['./debt-dashboard.component.css']
})
export class DebtDashboardComponent extends BaseComponent implements OnInit {

  FINANCE: any;
  debt_repartition_chart: any;
  cashflow_repartition_chart: any;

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
    this.service.setPageTitle('Cashflow Dasboard');
    this.searchService.show = false;

    this.get_debt_repartition();

  }


  get_debt_repartition() {
    //DESTROY CHART FIRSTLY
    if (this.debt_repartition_chart) this.debt_repartition_chart.destroy();
    this.requestings.debt_repartition_chart = true;
    this.service.get('cashflow').subscribe(
      (res: any) => {
        this.FINANCE = res?.data;
        this.create_debt_repartition_chart();
        this.create_cashflow_repartition_chart();
        this.requestings.debt_repartition_chart = false;
      }
    );
  }

  private create_debt_repartition_chart() {
    const labels: any[] = ['Dette en GMD', 'Dette en FCFA'];
    const values: any[] = [this.FINANCE.in_gmd.remaining_debt, this.FINANCE.in_xof.remaining_debt];

    const data: any = {
      labels: labels,
      datasets: [{
        label: 'Montant',
        data: values,
        backgroundColor: ['rgb(232, 62, 140)', 'rgb(9, 139, 246)',],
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

    this.debt_repartition_chart = new Chart(
      document.getElementById('debt_repartition_chart'),
      config
    );
  }

  private create_cashflow_repartition_chart() {
    const labels: any[] = ['Trésorerie en GMD', 'Trésorerie en FCFA'];
    const values: any[] = [this.FINANCE.in_gmd.cashflow, this.FINANCE.in_xof.cashflow];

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

    this.cashflow_repartition_chart = new Chart(
      document.getElementById('cashflow_repartition_chart'),
      config
    );

  }

}


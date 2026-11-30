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
  selector: 'app-stock-dashboard',
  templateUrl: './stock-dashboard.component.html',
  styleUrls: ['./stock-dashboard.component.css']
})
export class StockDashboardComponent extends BaseComponent implements OnInit {

  STOCK_REPARTITION: any;
  stock_repartition_chart: any;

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
    this.service.setPageTitle('Tableau de bord du stock');
    this.searchService.show = false;

    this.get_stock_repartition();

  }


  get_stock_repartition() {
    //DESTROY CHART FIRSTLY
    if (this.stock_repartition_chart) this.stock_repartition_chart.destroy();
    this.requestings.stock_repartition_chart = true;
    this.service.get('dashboard/stock-repartition').subscribe(
      (res: any) => {
        this.STOCK_REPARTITION = res?.data;
        this.create_stock_repartition_chart()
        this.requestings.stock_repartition_chart = false;
      }
    );
  }

  private create_stock_repartition_chart() {
    const labels: any[] = this.service.get_array_key_values(JSON.parse(JSON.stringify(this.STOCK_REPARTITION)), 'name');
    const values: any[] = [];

    this.STOCK_REPARTITION.forEach((item: any) => {
      values.push(this.colisagePipe.transform(item.stock || 0, item.article_per_package));
    });

    const data: any = {
      labels: labels,
      datasets: [{
        label: 'cts disponibles',
        legend: {
          position: 'bottom'
        },
        data: values,
        backgroundColor: this.service.bg_for_pie_chart(),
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

    this.stock_repartition_chart = new Chart(
      document.getElementById('stock_repartition_chart'),
      config
    );

  }

}

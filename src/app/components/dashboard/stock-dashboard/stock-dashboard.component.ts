import { Component, OnInit } from '@angular/core';
import { BaseComponent } from 'src/app/shared-module/base.component';
import { ActivatedRoute } from '@angular/router';
import { HomeService } from 'src/app/services/base/home.service';
import { SearchService } from 'src/app/services/base/search.service';
import { packageQuantityOnTotalProductPipe } from 'src/app/pipes/package-quantity-on-total-product.pipe';
import { BarItem } from 'src/app/shared-module/bar-list/bar-list.component';

@Component({
  selector: 'app-stock-dashboard',
  templateUrl: './stock-dashboard.component.html',
  styleUrls: ['./stock-dashboard.component.css']
})
export class StockDashboardComponent extends BaseComponent implements OnInit {

  /** Stock en cartons des articles renvoyés par le serveur (les mieux fournis en pièces). */
  stock: BarItem[] = [];
  loader = {
    loadError: false,
    retry: () => this.get_stock_repartition(),
  };

  constructor(
    public service: HomeService,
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
    this.loader.loadError = false;
    this.requestings.stock = true;
    this.service.get('dashboard/stock-repartition').subscribe(
      (res: any) => {
        this.stock = (res?.data || []).map((item: any) => ({
          label: item.name,
          value: Number(this.colisagePipe.transform(item.stock || 0, item.article_per_package)),
        }));
        this.requestings.stock = false;
      },
      () => {
        this.requestings.stock = false;
        this.loader.loadError = true;
      }
    );
  }

}

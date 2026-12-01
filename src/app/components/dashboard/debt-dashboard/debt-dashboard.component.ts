import { Component, OnInit } from '@angular/core';
import { BaseComponent } from 'src/app/shared-module/base.component';
import { ActivatedRoute } from '@angular/router';
import { HomeService } from 'src/app/services/base/home.service';
import { SearchService } from 'src/app/services/base/search.service';

@Component({
  selector: 'app-debt-dashboard',
  templateUrl: './debt-dashboard.component.html',
  styleUrls: ['./debt-dashboard.component.css']
})
export class DebtDashboardComponent extends BaseComponent implements OnInit {

  FINANCE: any;
  loader = {
    loadError: false,
    retry: () => this.get_finance(),
  };

  constructor(
    public service: HomeService,
    public routeObserver: ActivatedRoute,
    private searchService: SearchService
  ) {
    super(service, '', '', routeObserver);
    this.canInitData = false;
    this.canInitPaginate = false;
    this.canSubscribeToData = false;
  }


  ngOnInit() {
    super.ngOnInit();
    this.service.setPageTitle('Tableau de bord financier');
    this.searchService.show = false;

    this.get_finance();
  }


  get_finance() {
    this.loader.loadError = false;
    this.requestings.finance = true;
    this.service.get('cashflow').subscribe(
      (res: any) => {
        this.FINANCE = res?.data;
        this.requestings.finance = false;
      },
      () => {
        this.requestings.finance = false;
        this.loader.loadError = true;
      }
    );
  }

}

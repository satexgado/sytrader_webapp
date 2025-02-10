import { Component, OnInit, ViewChild } from '@angular/core';
import { BaseComponent } from 'src/app/shared-module/base.component';
import { FormBuilder } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { AccountService } from 'src/app/services/account/account.service';
import { HomeService } from 'src/app/services/base/home.service';
import { SearchService } from 'src/app/services/base/search.service';

declare var $: any;

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css'],
})
export class HomeComponent extends BaseComponent implements OnInit {

  CASHFLOW: any;
  COUNT_NEW_ORDERS: number = 0;
  constructor(
    public service: HomeService,
    protected formBuilder: FormBuilder,
    public routeObserver: ActivatedRoute,
    public auth: AccountService,
    private searchService: SearchService
  ) {
    super(service, '', '', routeObserver);
    this.canInitData = false;
    this.canInitPaginate = false;
    this.canSubscribeToData = false;
  }


  ngOnInit() {
    super.ngOnInit();
    this.service.setPageTitle('Bienvenue');
    this.searchService.show = false;

    this.accountService.profile.subscribe((profile: any) => {
      if (profile.user_type_id == 2 || profile.user_type_id == 3) {
        this.service.goTo('/stock/product');
      }
    });

    this.requestings.cashflow = true;
    this.service.get('cashflow').subscribe(
      (res: any) => {
        this.CASHFLOW = res.data;
        this.requestings.cashflow = false;
      }
    );

    this.requestings.new_orders = true;
    this.service.get('order/count/new').subscribe(
      (res: any) => {
        this.COUNT_NEW_ORDERS = res.data;
        this.requestings.new_orders = false;
      }
    );

  }

}

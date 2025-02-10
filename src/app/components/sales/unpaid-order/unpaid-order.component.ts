import { SearchService } from 'src/app/services/base/search.service';
import { Component, OnInit } from '@angular/core';
import { BaseComponent } from 'src/app/shared-module/base.component';
import { FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { UtilService } from 'src/app/services/config/util.service';
import { OrderService } from 'src/app/services/sales/order.service';

@Component({
  selector: 'app-unpaid-order',
  templateUrl: './unpaid-order.component.html',
  styleUrls: ['./unpaid-order.component.css']
})
export class UnpaidOrderComponent extends BaseComponent implements OnInit {

  constructor(
    public service: OrderService,
    public searchService: SearchService,
    public utilService: UtilService,
    private formBuilder: FormBuilder,
    private routeObserver: ActivatedRoute
  ) {
    super(service, 'sales/debt', '/by-status/21', routeObserver);

    this.purgeCacheBefore = true;
  }

  ngOnInit() {
    super.ngOnInit();

    this.service.setPageTitle('Factures Impayées');

    // UNIVERSAL SEARCH
    this.searchService.show = true;
    this.searchService.activeComponent = 'unpaid-order';
    this.searchService.searchSubject.subscribe((searchKeyword: string) => {
      if (this.searchService.activeComponent == 'unpaid-order') {
        // trigger when searchKeyword is deleted inside input, so we reset origin data
        if (searchKeyword == 'RESET-ORGIN-DATA') {
          this.service.goTo(this.localUrl);
        } else if (!/^ *$/.test(searchKeyword) && searchKeyword.length) {
          // trigger when searchKeyword is correct and valid, so we can search data
          this.service.goTo(this.localUrl + '/search/' + searchKeyword);
        }
      }
    });


  }

  showOrderItemInModal(order_item: any){
    this.currentItem = order_item;
    this.service.toggleModal('#modal_order');
  }
}



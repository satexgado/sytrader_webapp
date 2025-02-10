import { BaseComponent } from 'src/app/shared-module/base.component';
import { ActivatedRoute } from '@angular/router';
import { FormBuilder, FormGroup, Validators, Form } from '@angular/forms';
import { Component, OnInit } from '@angular/core';
import { OrderService } from 'src/app/services/sales/order.service';
import { ProductService } from 'src/app/services/stock/produt.service';
import { BaseService } from 'src/app/services/base/base.service';
import { Subject } from 'rxjs';

declare var $: any;

@Component({
  selector: 'app-product-details',
  templateUrl: './product-details.component.html',
  styleUrls: ['./product-details.component.css']
})
export class ProductDetailsComponent extends BaseComponent implements OnInit {
  historySubject = new Subject<any>();
  entrantSubject = new Subject<any>();
  stockExitSubject = new Subject<any>();

  constructor(
    public service: ProductService,
    private formBuilder: FormBuilder,
    private routeObserver: ActivatedRoute
  ) {
    super(service, 'stock/product/details', '', routeObserver);
    this.canInitData = false;
    this.canSubscribeToData = false;
    this.canGetBySlug = true;
    // free cache
    this.service.single = null;
  }

  ngOnInit() {
    super.ngOnInit();

    const paymentHistoriesService = new BaseService(`payment`);
      paymentHistoriesService.dataSubject.subscribe((data) => {
        if (!data) return;
        this.historySubject.next(data.data.data??[]);
      });

      const entrantService = new BaseService(`entrance`);
      entrantService.dataSubject.subscribe((data) => {
        if (!data) return;
        this.entrantSubject.next(data.data.data??[]);
      });

      const stockExitService = new BaseService(`stock-exit`);
      stockExitService.dataSubject.subscribe((data) => {
        if (!data) return;
        this.stockExitSubject.next(data.data.data??[]);
      });
    this.service.singleSubject.subscribe((single) => {
      if (!single) return;
      
      paymentHistoriesService.init(paymentHistoriesService.getServerUrl()+ '/by-product/'+single.id, this.getDataAnyway);

      
      entrantService.init(entrantService.getServerUrl()+ '/by-product/'+single.id, this.getDataAnyway);

      
      stockExitService.init(stockExitService.getServerUrl()+ '/by-product/'+single.id, this.getDataAnyway);
    });
    
  }

}



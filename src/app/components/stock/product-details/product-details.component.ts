import { BaseComponent } from 'src/app/shared-module/base.component';
import { ActivatedRoute } from '@angular/router';
import { FormBuilder, FormGroup, Validators, Form } from '@angular/forms';
import { Component, OnInit } from '@angular/core';
import { OrderService } from 'src/app/services/sales/order.service';
import { ProductService } from 'src/app/services/stock/produt.service';
import { BaseService } from 'src/app/services/base/base.service';
import { BehaviorSubject, from, Subject } from 'rxjs';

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
  entrantService = new BaseService(`entrance`);
  stockExitService = new BaseService(`stock-exit`);
  entrantPaginate: {from: number, last_page: number};
  stockExitPaginate: {from: number, last_page: number};

  parentID=0;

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


      this.entrantService.dataSubject.subscribe((data) => {
        if (!data) return;
        this.entrantSubject.next(data.data.data??[]);
        this.entrantPaginate = {
          from: data.data.current_page,
          last_page: data.data.last_page
        }   
      });

      this.stockExitService.dataSubject.subscribe((data) => {
        if (!data) return;
        this.stockExitSubject.next(data.data.data??[]);
        this.stockExitPaginate = {
          from: data.data.current_page,
          last_page: data.data.last_page
        }   
      });
    this.service.singleSubject.subscribe((single) => {
      if (!single) return;
      this.parentID = single.id;

      
      this.entrantService.init(this.entrantService.getServerUrl()+ '/by-product/'+single.id, this.getDataAnyway);

      
      this.stockExitService.init(this.stockExitService.getServerUrl()+ '/by-product/'+single.id, this.getDataAnyway);
    });
    
  }

  entrantSwitchPage(page){
    this.entrantService.init(this.entrantService.getServerUrl()+ '/by-product/'+this.parentID+'?page='+page, this.getDataAnyway);
  }

  stockExitSwitchPage(page){
    this.stockExitService.init(this.stockExitService.getServerUrl()+ '/by-product/'+this.parentID+'?page='+page, this.getDataAnyway);
  }

  calculateSum(data:any[], filter:number, column: string): number {
    return data.filter((item)=>item.product_id==filter).reduce((accumulator, current) => accumulator + current[column], 0);
  }
}



import { Component, OnInit, Input } from '@angular/core';
import { OrderService } from 'src/app/services/sales/order.service';

@Component({
  selector: 'app-order-print',
  templateUrl: './order-print.component.html',
  styleUrls: ['./order-print.component.css']
})
export class OrderPrintComponent implements OnInit {

  @Input() order: any;

  constructor(public service: OrderService) { }

  ngOnInit(): void {
   
  }

}

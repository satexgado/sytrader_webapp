import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { SharedModule } from 'src/app/shared-module/shared.module';
import { CreateSalesComponent } from './create-sales/create-sales.component';
import { SaleProductsComponent } from './create-sales/sale-products/sale-products.component';
import { CustomerPickerComponent } from './create-sales/customer-picker/customer-picker.component';
import { CustomerComponent } from './customer/customer.component';
import { OrdersComponent } from './orders/orders.component';
import { CustomerDetailsComponent } from './customer-details/customer-details.component';
import { NgMultiSelectDropDownModule } from "ng-multiselect-dropdown";
import { OrderDetailsComponent } from './order-details/order-details.component';
import { EditSalesComponent } from './edit-sales/edit-sales.component';
import { OrderEditGuard } from 'src/app/services/account/order-edit.guard';
import { UnpaidOrderComponent } from './unpaid-order/unpaid-order.component';
import { CanceledOrderComponent } from './canceled-order/canceled-order.component';
import { OrderHistoryComponent } from './order-history/order-history.component';
import { OrderPrintComponent } from './order-print/order-print.component';
import { authGuard } from 'src/app/services/account/auth.guard';
import { AutofocusDirective } from 'src/app/directives/autofocus.directive';
import { NoScrollInputDirective } from 'src/app/directives/noscroll.directive';
import { PendingOrderComponent } from './pending-order/pending-order.component';
// INSTALLED

const appRoute: Routes = [
  { path: '', redirectTo: 'inventory', pathMatch: 'full' },

  { path: 'create', component: CreateSalesComponent, canActivate: [authGuard], data: { component: 'order-create' } },
  { path: 'edit/:id', component: EditSalesComponent, canActivate: [authGuard], data: { component: 'order-edit' } },

  { path: 'customer', component: CustomerComponent, canActivate: [authGuard], data: { component: 'customer-index' } },
  { path: 'customer/:slug', component: CustomerDetailsComponent, canActivate: [authGuard], data: { component: 'sales' } },
  { path: 'customer/page/:page', component: CustomerComponent, canActivate: [authGuard], data: { component: 'customer-index' } },
  { path: 'customer/search/:keyword', component: CustomerComponent, canActivate: [authGuard], data: { component: 'customer-index' } },
  { path: 'customer/search/:keyword/page/:page', component: CustomerComponent, canActivate: [authGuard], data: { component: 'customer-index' } },

  { path: 'order', component: OrdersComponent, canActivate: [authGuard], data: { component: 'order-index' }, },
  { path: 'order/page/:page', component: OrdersComponent, canActivate: [authGuard], data: { component: 'order-index' }, },
  { path: 'order/search/:keyword', component: OrdersComponent, canActivate: [authGuard], data: { component: 'order-index' }, },
  { path: 'order/search/:keyword/page/:page', component: OrdersComponent, canActivate: [authGuard], data: { component: 'order-index' }, },
  { path: 'order/details/:id', component: OrderDetailsComponent, canActivate: [authGuard], data: { component: 'order-details' }, },

  { path: 'history', component: OrderHistoryComponent, canActivate: [authGuard], data: { component: 'sales' } },
  { path: 'history/page/:page', component: OrderHistoryComponent, canActivate: [authGuard], data: { component: 'sales' } },
  { path: 'history/search/:keyword', component: OrderHistoryComponent, canActivate: [authGuard], data: { component: 'sales' } },
  { path: 'history/search/:keyword/page/:page', component: OrderHistoryComponent, canActivate: [authGuard], data: { component: 'sales' } },

  { path: 'debt', component: UnpaidOrderComponent, canActivate: [authGuard], data: { component: 'sales' } },
  { path: 'debt/page/:page', component: UnpaidOrderComponent, canActivate: [authGuard], data: { component: 'sales' } },
  { path: 'debt/search/:keyword', component: UnpaidOrderComponent, canActivate: [authGuard], data: { component: 'sales' } },
  { path: 'debt/search/:keyword/page/:page', component: UnpaidOrderComponent, canActivate: [authGuard], data: { component: 'sales' } },

  { path: 'canceled', component: CanceledOrderComponent, canActivate: [authGuard], data: { component: 'sales' } },
  { path: 'canceled/page/:page', component: CanceledOrderComponent, canActivate: [authGuard], data: { component: 'sales' } },
  { path: 'canceled/search/:keyword', component: CanceledOrderComponent, canActivate: [authGuard], data: { component: 'sales' } },
  { path: 'canceled/search/:keyword/page/:page', component: CanceledOrderComponent, canActivate: [authGuard], data: { component: 'sales' } },

  { path: 'pending', component: PendingOrderComponent, canActivate: [authGuard], data: { component: 'sales' } },
  { path: 'pending/page/:page', component: PendingOrderComponent, canActivate: [authGuard], data: { component: 'sales' } },
  { path: 'pending/search/:keyword', component: PendingOrderComponent, canActivate: [authGuard], data: { component: 'sales' } },
  { path: 'pending/search/:keyword/page/:page', component: PendingOrderComponent, canActivate: [authGuard], data: { component: 'sales' } },

];

@NgModule({
  declarations: [CreateSalesComponent, SaleProductsComponent, CustomerPickerComponent, PendingOrderComponent, CustomerComponent, OrdersComponent, CustomerDetailsComponent, OrderDetailsComponent, EditSalesComponent, UnpaidOrderComponent, CanceledOrderComponent, OrderHistoryComponent, OrderPrintComponent,  AutofocusDirective, NoScrollInputDirective],
  imports: [
    SharedModule,
    RouterModule.forChild(appRoute),
    NgMultiSelectDropDownModule.forRoot(),

  ],
})
export class SalesModule { }




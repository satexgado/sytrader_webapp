import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { SharedModule } from 'src/app/shared-module/shared.module';
import { NgMultiSelectDropDownModule } from "ng-multiselect-dropdown";
import { SupplierComponent } from './supplier/supplier.component';
import { ProductEntranceComponent } from './product-entrance/product-entrance.component';
import { ProductMovementComponent } from './product-movement/product-movement.component';
import { InventoryComponent } from './inventory/inventory.component';
import { ProductIndexComponent } from './product-index/product-index.component';
import { ProductDetailsComponent } from './product-details/product-details.component';
import { authGuard } from 'src/app/services/account/auth.guard';
import { ProductArchiveComponent } from './product-archive/product-archive.component';
// INSTALLED

const appRoute: Routes = [
  { path: '', redirectTo: 'inventory', pathMatch: 'full' },

  { path: 'supplier', component: SupplierComponent, canActivate: [authGuard], data: { component: 'stock' } },
  { path: 'supplier/page/:page', component: SupplierComponent, canActivate: [authGuard], data: { component: 'stock' } },
  { path: 'supplier/search/:keyword', component: SupplierComponent, canActivate: [authGuard], data: { component: 'stock' } },
  { path: 'supplier/search/:keyword/page/:page', component: SupplierComponent, canActivate: [authGuard], data: { component: 'stock' } },

  { path: 'product', component: ProductIndexComponent, canActivate: [authGuard], data: { component: 'product-index' } },
  { path: 'product/page/:page', component: ProductIndexComponent, canActivate: [authGuard], data: { component: 'product-index' } },
  { path: 'product/search/:keyword', component: ProductIndexComponent, canActivate: [authGuard], data: { component: 'product-index' } },
  { path: 'product/search/:keyword/page/:page', component: ProductIndexComponent, canActivate: [authGuard], data: { component: 'product-index' } },
  { path: 'product/sort/:sort_by', component: ProductIndexComponent, canActivate: [authGuard], data: { component: 'product-index' } },
  { path: 'product/sort/:sort_by/page/:page', component: ProductIndexComponent, canActivate: [authGuard], data: { component: 'product-index' } },

  { path: 'masquer', component: ProductArchiveComponent, canActivate: [authGuard], data: { component: 'product-archive' } },
  { path: 'masquer/page/:page', component: ProductArchiveComponent, canActivate: [authGuard], data: { component: 'product-archive' } },
  { path: 'masquer/search/:keyword', component: ProductArchiveComponent, canActivate: [authGuard], data: { component: 'product-archive' } },
  { path: 'masquer/search/:keyword/page/:page', component: ProductArchiveComponent, canActivate: [authGuard], data: { component: 'product-archive' } },
  { path: 'masquer/sort/:sort_by', component: ProductArchiveComponent, canActivate: [authGuard], data: { component: 'product-archive' } },
  { path: 'masquer/sort/:sort_by/page/:page', component: ProductArchiveComponent, canActivate: [authGuard], data: { component: 'product-archive' } },

  { path: 'entrance/search/:keyword', component: ProductEntranceComponent, canActivate: [authGuard], data: { component: 'stock' } },
  { path: 'entrance/search/:keyword/page/:page', component: ProductEntranceComponent, canActivate: [authGuard], data: { component: 'stock' } },

  { path: 'product/details/:slug', component: ProductDetailsComponent, canActivate: [authGuard], data: { component: 'product-details' } },

  { path: 'entrance', component: ProductEntranceComponent, canActivate: [authGuard], data: { component: 'stock' } },
  { path: 'entrance/page/:page', component: ProductEntranceComponent, canActivate: [authGuard], data: { component: 'stock' } },
  { path: 'entrance/search/:keyword', component: ProductEntranceComponent, canActivate: [authGuard], data: { component: 'stock' } },
  { path: 'entrance/search/:keyword/page/:page', component: ProductEntranceComponent, canActivate: [authGuard], data: { component: 'stock' } },

  { path: 'movement', component: ProductMovementComponent, canActivate: [authGuard], data: { component: 'stock' } },
  { path: 'movement/page/:page', component: ProductMovementComponent, canActivate: [authGuard], data: { component: 'stock' } },
  { path: 'movement/search/:keyword', component: ProductMovementComponent, canActivate: [authGuard], data: { component: 'stock' } },
  { path: 'movement/search/:keyword/page/:page', component: ProductMovementComponent, canActivate: [authGuard], data: { component: 'stock' } },

  { path: 'inventory', component: InventoryComponent, canActivate: [authGuard], data: { component: 'stock' } },
  { path: 'inventory/page/:page', component: InventoryComponent, canActivate: [authGuard], data: { component: 'stock' } },
  { path: 'inventory/search/:keyword', component: InventoryComponent, canActivate: [authGuard], data: { component: 'stock' } },
  { path: 'inventory/search/:keyword/page/:page', component: InventoryComponent, canActivate: [authGuard], data: { component: 'stock' } },
  { path: 'inventory/sort/:sort_by', component: InventoryComponent, canActivate: [authGuard], data: { component: 'stock' } },
  { path: 'inventory/sort/:sort_by/page/:page', component: InventoryComponent, canActivate: [authGuard], data: { component: 'stock' } },


];

@NgModule({
  declarations: [SupplierComponent, ProductArchiveComponent,ProductEntranceComponent, ProductMovementComponent, InventoryComponent, ProductIndexComponent, ProductDetailsComponent],
  imports: [
    SharedModule,
    RouterModule.forChild(appRoute),
    NgMultiSelectDropDownModule.forRoot(),

  ],
})
export class StockModule { }



import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { SharedModule } from 'src/app/shared-module/shared.module';
import { packageQuantityOnTotalProductPipe } from 'src/app/pipes/package-quantity-on-total-product.pipe';
import { SalesDashboardComponent } from './sales-dashboard/sales-dashboard.component';
import { ExpenseDashboardComponent } from './expense-dashboard/expense-dashboard.component';
import { StockDashboardComponent } from './stock-dashboard/stock-dashboard.component';
import { DebtDashboardComponent } from './debt-dashboard/debt-dashboard.component';

const appRoute: Routes = [
  { path: '', redirectTo: 'sales', pathMatch: 'full' },
  { path: 'sales', component: SalesDashboardComponent },
  { path: 'expense', component: ExpenseDashboardComponent },
  { path: 'finance', component: DebtDashboardComponent },
  { path: 'stock', component: StockDashboardComponent },
];

@NgModule({
  declarations: [SalesDashboardComponent, ExpenseDashboardComponent, StockDashboardComponent, DebtDashboardComponent],
  imports: [
    SharedModule,
    RouterModule.forChild(appRoute),

  ],
  providers:[packageQuantityOnTotalProductPipe]
})
export class DashboardModule { }


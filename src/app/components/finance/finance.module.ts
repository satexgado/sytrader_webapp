import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { SharedModule } from 'src/app/shared-module/shared.module';
import { CashflowComponent } from './cashflow/cashflow.component';
import { ExpensesComponent } from './expenses/expenses.component';
import { PurchasesComponent } from './purchases/purchases.component';

const appRoute: Routes = [
  { path: '', redirectTo: 'cashflow', pathMatch: 'full' },
  { path: 'purchase', component: PurchasesComponent },
  { path: 'cashflow', component: CashflowComponent },
  
  { path: 'expense', component: ExpensesComponent },
  { path: 'expense/page/:page', component: ExpensesComponent },
  { path: 'expense/search/:keyword', component: ExpensesComponent },
  { path: 'expense/search/:keyword/page/:page', component: ExpensesComponent },
];

@NgModule({
  declarations: [CashflowComponent, ExpensesComponent, PurchasesComponent],
  imports: [
    SharedModule,
    RouterModule.forChild(appRoute),

  ],
})
export class FinanceModule { }


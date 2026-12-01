import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from 'src/app/shared-module/shared.module';
import { CashflowTabComponent } from './cashflow-tab/cashflow-tab.component';
import { ExpenseNaturesComponent } from './expense-natures/expense-natures.component';
import { PlanChartComponent } from './plan-chart/plan-chart.component';
import { ProductsTabComponent } from './products-tab/products-tab.component';
import { PlanTabComponent } from './plan-tab/plan-tab.component';
import { PlanningPageComponent } from './planning-page/planning-page.component';
import { ReviewTabComponent } from './review-tab/review-tab.component';
import { ScenariosTabComponent } from './scenarios-tab/scenarios-tab.component';
import { StockTabComponent } from './stock-tab/stock-tab.component';

const routes: Routes = [
  { path: '', component: PlanningPageComponent },
  { path: '**', redirectTo: '' },
];

@NgModule({
  declarations: [
    PlanningPageComponent,
    PlanTabComponent,
    ScenariosTabComponent,
    CashflowTabComponent,
    ReviewTabComponent,
    StockTabComponent,
    ProductsTabComponent,
    PlanChartComponent,
    ExpenseNaturesComponent,
  ],
  imports: [
    SharedModule,
    RouterModule.forChild(routes),
  ],
})
export class PlanningModule { }

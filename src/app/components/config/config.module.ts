import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { SharedModule } from 'src/app/shared-module/shared.module';
import { CountryComponent } from './country/country.component';
import { CityComponent } from './city/city.component';
import { CategorieComponent } from './categorie/categorie.component';
import { CurrencyComponent } from './currency/currency.component';
import { ShopComponent } from './shop/shop.component';
import { ExpenseTypeComponent } from './expense-type/expense-type.component';
// INSTALLED

const appRoute: Routes = [
  { path: '', redirectTo: 'country', pathMatch: 'full' },
  { path: 'country', component: CountryComponent },
  { path: 'country/page/:page', component: CountryComponent },
  { path: 'country/search/:keyword', component: CountryComponent },
  { path: 'country/search/:keyword/page/:page', component: CountryComponent },

  { path: 'city', component: CityComponent },
  { path: 'city/page/:page', component: CityComponent },
  { path: 'city/search/:keyword', component: CityComponent },
  { path: 'city/search/:keyword/page/:page', component: CityComponent },

  { path: 'category', component: CategorieComponent },
  { path: 'category/page/:page', component: CategorieComponent },
  { path: 'category/search/:keyword', component: CategorieComponent },
  { path: 'category/search/:keyword/page/:page', component: CategorieComponent },

  { path: 'currency', component: CurrencyComponent },
  { path: 'currency/page/:page', component: CurrencyComponent },
  { path: 'currency/search/:keyword', component: CurrencyComponent },
  { path: 'currency/search/:keyword/page/:page', component: CurrencyComponent },

  { path: 'shop', component: ShopComponent },
  { path: 'shop/page/:page', component: ShopComponent },
  { path: 'shop/search/:keyword', component: ShopComponent },
  { path: 'shop/search/:keyword/page/:page', component: ShopComponent },

  { path: 'expense-type', component: ExpenseTypeComponent},
  { path: 'expense-type/page/:page', component: ExpenseTypeComponent },
];

@NgModule({
  declarations: [CountryComponent, CityComponent, CategorieComponent, CurrencyComponent, ShopComponent, ExpenseTypeComponent],
  imports: [
    SharedModule,
    RouterModule.forChild(appRoute),

  ],
})
export class ConfigModule { }


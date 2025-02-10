import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { SharedModule } from 'src/app/shared-module/shared.module';
import { AddonsModule } from '../addons/addons.module';
import { HomeComponent } from './home.component';
// INSTALLED

const appRoute: Routes = [{ path: '', component: HomeComponent }];

@NgModule({
  declarations: [HomeComponent],
  imports: [
    SharedModule,
    AddonsModule,
    RouterModule.forChild(appRoute),

  ],
})
export class HomeModule {}

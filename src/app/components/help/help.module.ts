import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { SharedModule } from 'src/app/shared-module/shared.module';
import { HelpComponent } from './help.component';

const appRoute: Routes = [{ path: '', component: HelpComponent }];

@NgModule({
  declarations: [HelpComponent],
  imports: [
    SharedModule,
    RouterModule.forChild(appRoute),
  ],
})
export class HelpModule {}

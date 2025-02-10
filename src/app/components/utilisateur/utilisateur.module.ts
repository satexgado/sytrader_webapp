import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { SharedModule } from 'src/app/shared-module/shared.module';
import { UtilisateurIndexComponent } from './utilisateur-index/utilisateur-index.component';
import { UtilisateurDetailsComponent } from './utilisateur-details/utilisateur-details.component';
//DOWNLOADED

const appRoute: Routes = [
  { path: '', component: UtilisateurIndexComponent },
  { path: 'page/:page', component: UtilisateurIndexComponent },
  { path: 'details/:slug', component: UtilisateurDetailsComponent },
  { path: 'search/:keyword', component: UtilisateurIndexComponent },
  { path: 'search/:keyword/page/:page', component: UtilisateurIndexComponent },
];
@NgModule({
  declarations: [UtilisateurIndexComponent, UtilisateurDetailsComponent],
  imports: [SharedModule, RouterModule.forChild(appRoute)],
})
export class UtilisateurModule {}

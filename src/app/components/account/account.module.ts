
import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { SharedModule } from 'src/app/shared-module/shared.module';
import { authGuard } from '../../services/account/auth.guard';
import { LoginComponent } from './login/login.component';
import { ProfileComponent } from './profile/profile.component';
import { PasswordComponent } from './password/password.component';
import { NgMultiSelectDropDownModule } from "ng-multiselect-dropdown";
import { FacebookLoginProvider, SocialLoginModule, SocialAuthServiceConfig } from 'angularx-social-login';

const appRoute: Routes = [
  { path: '', redirectTo: 'login' },
  {
    path: 'login',
    canActivate: [authGuard],
    component: LoginComponent,
    data: { only_if_not_logged: true }
  },
  { path: 'reset-password', component: PasswordComponent },
  { path: 'reset-password/:token', component: PasswordComponent },
  { path: 'profile', canActivate: [authGuard], component: ProfileComponent, data: { component: 'account' } }
];

@NgModule({
  declarations: [
    LoginComponent,
    ProfileComponent,
    PasswordComponent
  ],
  imports: [
    SharedModule,
    NgMultiSelectDropDownModule.forRoot(),
    RouterModule.forChild(appRoute),
    SocialLoginModule
  ],
  providers: [
    {
      provide: 'SocialAuthServiceConfig',
      useValue: {
        autoLogin: false,
        providers: [
          {
            id: FacebookLoginProvider.PROVIDER_ID,
            provider: new FacebookLoginProvider(
              '843760109975910'
            )
          }
        ]
      } as SocialAuthServiceConfig,
    }
  ],

})
export class AccountModule { }

//SOFRICOM FACEBOOK SECRET '1066060177441787'

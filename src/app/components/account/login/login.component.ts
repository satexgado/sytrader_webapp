import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { take } from 'rxjs/operators';
import { AccountService } from '../../../services/account/account.service';
import { DemoService } from '../../../services/account/demo.service';

declare var $: any;

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css'],
})
export class LoginComponent implements OnInit {
  public form: FormGroup;
  public requesting = false;
  public requesting_facebook = false;
  /** « loading » le temps de savoir si le serveur propose des comptes de démonstration. */
  public view: 'loading' | 'demo' | 'form' = 'loading';
  public accounts: any[] = [];
  /** Compte de démonstration en cours d'ouverture. */
  public entering: string = null;
  public message: string;

  constructor(
    public service: AccountService,
    private formBuilder: FormBuilder,
    private demo: DemoService
  ) { }

  ngOnInit() {
    this.service.setPageTitle('Connexion');
    this.service.setBackgroundImage();

    this.form = this.formBuilder.group({
      email: [null, [Validators.required, Validators.email]],
      password: [null, [Validators.required]],
      remember_me: [true],
    });

    this.demo.accounts.pipe(take(1)).subscribe((accounts: any[]) => {
      this.accounts = accounts;
      this.view = accounts.length ? 'demo' : 'form';
    });
  }

  /** Démonstration : entre avec le compte choisi. */
  enter(account: any) {
    this.entering = account.key;

    this.service.demo_login(account.key).subscribe(
      (res: any) => {
        if (res.success) {
          this.welcome(res.data, true);
        } else {
          this.service.notify('warning', res.message, true, 5000);
          this.entering = null;
        }
      },
      () => {
        this.service.notify('warning', 'serverError', true, 5000);
        this.entering = null;
      }
    );
  }

  login() {
    const formValue = this.form.value;
    this.requesting = true;

    this.service.login(formValue).subscribe(
      (res: any) => {
        if (res.success) {
          this.welcome(res.data, formValue.remember_me);
        } else {
          this.service.notify('warning', res.message, true, 5000);
        }
        this.requesting = false;
      },
      (error) => {
        this.service.notify('info', 'loginIncorrect', true, 5000);
        this.requesting = false;
      }
    );
  }

  private welcome(data: any, rememberMe: boolean) {
    this.service.authenticate(data, rememberMe);
    this.service.notify('simple', 'WELCOME', true, 5000);
    //TO REFESH ENTIRE SESSION
    let welecome_module_url: string = '';
    // product is a home component for validator and editor
    if (data.user.user_type_id == 2 || data.user.user_type_id == 3) {
      welecome_module_url = 'stock/product';
    }
    window.location.replace(this.service.getSiteUrl() + welecome_module_url);
  }


}

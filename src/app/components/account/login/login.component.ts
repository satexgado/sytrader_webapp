import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AccountService } from '../../../services/account/account.service';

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
  public view = 'form';
  public message: string;

  constructor(
    public service: AccountService,
    private formBuilder: FormBuilder
  ) { }

  ngOnInit() {
    this.service.setPageTitle('Connexion');
    this.service.setBackgroundImage();

    this.form = this.formBuilder.group({
      email: [null, [Validators.required, Validators.email]],
      password: [null, [Validators.required]],
      remember_me: [true],
    });


  }

  login() {
    const formValue = this.form.value;
    this.requesting = true;

    this.service.login(formValue).subscribe(
      (res: any) => {
        if (res.success) {
          this.service.authenticate(res.data, formValue.remember_me);
          this.service.notify('simple', 'WELCOME', true, 5000);
          //TO REFESH ENTIRE SESSION
          let welecome_module_url: string = '';
          // product is a home component for validator and editor
          if (res.data.user.user_type_id == 2 || res.data.user.user_type_id == 3) {
            welecome_module_url = 'stock/product';
          }
          window.location.replace(this.service.getSiteUrl() + welecome_module_url);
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


}

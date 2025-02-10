import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AccountService } from '../../../services/account/account.service';
import {ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-password',
  templateUrl: './password.component.html',
  styleUrls: ['./password.component.css'],
})
export class PasswordComponent implements OnInit {
  public form: FormGroup;
  public resetForm: FormGroup;
  public requesting = false;
  message: string = '';
  view: string = null;
  public email: string;
  private token: string = null;
  private formValue: any;

  constructor(
    public service: AccountService,
    private formBuilder: FormBuilder,
    private activated: ActivatedRoute
  ) {}

  ngOnInit() {
    this.service.setPageTitle('Rénitialisation du mot de passe');
    this.service.setBackgroundImage();
    this.form = this.formBuilder.group({
      email: [null, [Validators.required, Validators.email]],
    });

    // ckeck if token in url is availble
    this.activated.paramMap.subscribe((param) => {
      if (param.has('token')) {
        this.token = param.get('token');
        this.requesting = true;
        this.service.get('check-token/' + this.token).subscribe((res: any) => {
          // token is avaible
          if (res.success) {
            // init password editig form
            this.resetForm = this.formBuilder.group({
              password: [null, [Validators.required]],
            });
            // show form in template
            this.view = 'edit';
            this.service.setPageTitle('Changement du mot de passe');
          } else {
            // tokenIValid (token doesn't exist)
            // we show error message
            this.service.notify('warning', 'tokenInvalid', true, 5000);
            this.view = 'tokenInvalid';
          }
          this.requesting = false;
        });
      } else {
        this.view = 'reset';
      }
    });
  }

  start_reseting() {
    this.formValue = this.form.value;
    this.email = this.formValue.email;
    this.sendResetLink();
  }

  // send reset link to user's inbox
  sendResetLink() {
    this.requesting = true;

    this.service.send_reset_password_link(this.formValue).subscribe(
      (res: any) => {
        if (res.success) {
          // email with reset link has been sent
          this.view = 'success';
          this.service.notify('default', 'passwordEmailSent', true, 5000);
        } else {
          // email not exist
          this.service.notify('warning', 'emailNotExist', true, 5000);
        }
        this.requesting = false;
      },
      (error) => {
        this.service.notify('error', 'serverError');
        this.requesting = false;
      }
    );
  }

  // set new password
  resetPassword() {
    const formValue = this.resetForm.value;
    formValue.token = this.token;

    this.requesting = true;
      formValue.forgot_password_token = this.token; // server need token to reset password
      this.service.reset_password(formValue).subscribe(
        (res: any) => {
          if (res.success) {
            // password has been successfully changed
            this.service.notify('simple', 'passwordChanged', true, 7000);
            this.service.goTo('/account/login')
          } else {
            // tokenIValid
              this.service.notify('warning', 'tokenInvalid', true, 5000);
              this.view = 'tokenInvalid';
          }
          this.requesting = false;
        },
        (error) => {
          this.service.notify('error', 'serverError');
          this.requesting = false;
        }
      );

    // if (formValue.password) {

    // } else {
    //   this.service.notify('warning', 'passwordNotMatch', true, 5000);
    // }
  }
}

import { Component, OnInit } from '@angular/core';
import { BaseComponent } from 'src/app/shared-module/base.component';
import { FormBuilder, FormControl, Validators, Form } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { AccountService } from 'src/app/services/account/account.service';
import { UtilService } from 'src/app/services/config/util.service';
import { IDropdownSettings } from 'ng-multiselect-dropdown';
import { CountryService } from 'src/app/services/localisation/country.service';
import { FileConfig } from 'src/app/shared-module/file-manager/file.config';

declare var $: any;

@Component({
  selector: 'app-profile',
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.css'],
})
export class ProfileComponent extends BaseComponent implements OnInit {
  // INTERESTS MULTI SELECT CONFIGURATION
  dropdownSettings: IDropdownSettings = {};
  // PROFILE PICTURE
  fileConfig: FileConfig;

  constructor(
    public service: AccountService,
    public utilService: UtilService,
    public formBuilder: FormBuilder,
    public joukou: CountryService,
    public routeObserver: ActivatedRoute
  ) {
    super(service, '/account/profile', '', routeObserver);

    this.canInitData = false;
    this.canInitPaginate = false;
  }

  ngOnInit() {
    super.ngOnInit();
    this.service.setPageTitle('Mon profil');
    this.initPersonneForm();
    this.initPassForm();
    this.initMailForm();

  }


  // THIS FUNCTION INIT TODJER, ADMIN AND TODJES AGENT EDIT PFROFILE FORM
  initPersonneForm() {
    this.forms.personne = this.formBuilder.group({
      name: [this.profile?.personne?.name, Validators.required],
      first_name: [this.profile?.personne?.first_name, Validators.required],
      gender_id: [this.profile?.personne?.gender_id, Validators.required],
      birth_date: [this.profile?.personne?.birth_date, Validators.required],
      country_id: [this.profile?.personne?.country_id, Validators.required],
      city_id: [this.profile?.personne?.city_id],
      address: [this.profile?.personne?.address],
      phone: [this.profile?.personne?.phone, Validators.required],
      whatsapp: [this.profile?.personne?.whatsapp],
      facebook: [this.profile?.personne?.facebook],
      instagram: [this.profile?.personne?.instagram],
    });

    this.utilService.getCities(this.profile?.personne?.country_id);
  }


  updatePersonne() {
    const formValue = this.forms.personne.value;
    formValue.indicatif = this.profile.personne?.country.indicatif;
    if (formValue.interests) {
      formValue.interests = this.service.get_array_key_values(
        JSON.parse(JSON.stringify(formValue.interests)),
        'id'
      );
    }

    this.requestings.info = true;
    this.service.update_profile(formValue).subscribe(
      (res: any) => {
        if (res.success) {
          localStorage.setItem('account', JSON.stringify(res.data.user));
          this.service.profile.next(res.data.user);
          this.service.notify('success', 'SUCCESS', true, 5000);
        }
        this.requestings.info = false;
      },
      (error: any) => {
        this.service.notify('info', 'ERROR', true, 5000);
        this.requestings.info = false;
      }
    );
  }

  initMailForm() {
    //init our edit form
    this.forms.mail = this.formBuilder.group({
      email: [null, Validators.required],
      current_password: [null, Validators.required],
    });
  }

  updateMail() {
    let formValue = this.forms.mail.value;
    this.requestings.mail = true;

    this.service.update_mail(formValue).subscribe(
      (res: any) => {
        if (res.success) {
          this.service.notify('success', 'SUCCESS', true, 5000);
          this.requestings.mail = false;
          this.initMailForm();
        } else {
          this.requestings.mail = false;
          this.service.notify('info', res.message, true, 10000);
        }
      },
      (error) => {
        this.service.notify('info', 'ERROR', true, 5000);
        this.requestings.mail = false;
      }
    );
  }


  initPassForm() {
    this.forms.pass = this.formBuilder.group({
      current_password: [null, Validators.required],
      password: [null, Validators.required],
      logout_all_devices: [true],
    });
  }

  updatePassword() {
    const formValue = this.forms.pass.value;
    this.requestings.pass = true;

    this.service.update_password(formValue).subscribe(
      (res: any) => {
        if (res.success) {
          this.service.notify('success', 'passwordChanged', true, 5000);
          this.requestings.pass = false;
          this.initMailForm();

          if (formValue.logout_all_devices) {
            localStorage.removeItem('account');
            localStorage.removeItem('token');
            this.service.auth.next(false);
            this.service.goTo('/account/login');
          }

        } else {
          this.requestings.pass = false;
          this.service.notify('info', res.message, true, 10000);
        }
      },
      (error) => {
        this.service.notify('info', 'ERROR', true, 5000);
        this.requestings.pass = false;
      }
    );
  }

  editImage() {
    this.fileConfig = {
      tableName: '',
      parent_id: this.profile.user_id,
      type: 1,
      acceptedFiles: '.jpg,.jpeg,.png',
      canUploadFiles: true,
      validatorPaterns: '/image-jpg|jpeg|png|PNG/',
      canShowDiapo: false,
      canGetFiles: true,
      mediaTypeToGet: 1,
      canShowFiles: true,
      canDelete: true,
      maxFileToUpload: 1,
      maxFileSize: 5000000,
      height: 300,
      width: 300,
      compressImage: false
    };
    if (this.profile.user_type_id == 2) {
      this.fileConfig.tableName = 'advertiser';
    }
    else {
      this.fileConfig.tableName = 'personne';
    }
    this.currentItem = this.profile;
    // FILE CONFIG
    this.service.toggleModal('#modal__file');
  }

  insertImageInTemplate() {
    this.service.refrehSession();
    this.service.toggleModal('#modal__file');
    this.currentItem = null;
  }
}

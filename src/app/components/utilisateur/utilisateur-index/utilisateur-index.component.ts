import { SearchService } from 'src/app/services/base/search.service';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { BaseComponent } from 'src/app/shared-module/base.component';
import { FormBuilder, FormGroup, Validators, Form } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { UserService } from 'src/app/services/account/user.service';
import { UtilService } from 'src/app/services/config/util.service';

@Component({
  selector: 'app-utilisateur-index',
  templateUrl: './utilisateur-index.component.html',
  styleUrls: ['./utilisateur-index.component.css'],
})
export class UtilisateurIndexComponent extends BaseComponent implements OnInit {

  constructor(
    public service: UserService,
    public searchService: SearchService,
    public utilService: UtilService,
    private formBuilder: FormBuilder,
    private routeObserver: ActivatedRoute,
    private router: Router,
    private cdRef: ChangeDetectorRef
  ) {
    super(service, 'utilisateur', '', routeObserver);
  }

  ngOnInit() {
    super.ngOnInit();

    this.service.setPageTitle('Utilisateurs');


    // UNIVERSAL SEARCH
    this.searchService.show = true;
    this.searchService.activeComponent = 'utilisateur';
    this.searchService.searchSubject.subscribe((searchKeyword: string) => {
      if (this.searchService.activeComponent == 'utilisateur') {
        // Get current query parameters
        const currentQueryParams = { ...this.routeObserver.snapshot.queryParams };
        
        if (searchKeyword == 'RESET-ORGIN-DATA') {
          // Remove search parameter and navigate
          delete currentQueryParams['search'];
          this.router.navigate([this.localUrl], { 
            queryParams: currentQueryParams,
            // queryParamsHandling: 'merge'
          });
          
        } else if (!/^ *$/.test(searchKeyword) && searchKeyword.length) {
          // Add/update search parameter and navigate
          this.router.navigate([this.localUrl], { 
            queryParams: { ...currentQueryParams, search: searchKeyword },
            queryParamsHandling: 'merge'
          });
        } else {
          // Empty search - remove search parameter if it exists
          if (currentQueryParams['search']) {
            delete currentQueryParams['search'];
            this.router.navigate([this.localUrl], { 
              queryParams: currentQueryParams
            });
          }
        }
      }
    });


  }

  initAddForm() {
    this.destroyPreviousForms();
    this.cdRef.detectChanges();
    this.modalTitle = 'Nouvel utilisateur';
    this.forms.add = this.formBuilder.group({
      name: [null, Validators.required],
      first_name: [null, Validators.required],
      user_type_id: [null, Validators.required],
      gender_id: [null, Validators.required],
      // country_id: [null, Validators.required],
      // city_id: [null],
      // address: [null],
      // phone: [null, Validators.required],
      // whatsapp: [null],
    });

    this.service.toggleModal('#modal__form');
  }

  add() {
    const formValue = this.forms.add.value;
    this.requesting = true;
    this.service.post(this.service.getServerUrl(), formValue).subscribe(
      (res: any) => {
        if (res.success) {
          this.service.add(res.data);
          this.service.toggleModal('#modal__form');
          this.service.notify('success', 'SUCCESS');
          this.requesting = false;
        } else {
          this.service.notify('error', 'ERROR');
          this.requesting = false;
        }
      },
      (error) => {
        this.service.notify('error', 'serverError');
        this.requesting = false;
      }
    );
  }

  initEditForm(item: any, index: any) {
    // destroy all previous forms
    this.destroyPreviousForms();
    this.cdRef.detectChanges();
    //set Modal Title Form
    this.modalTitle = "Modification d'un utilisateur ";
    //save current item
    this.currentItem = item;
    //save current item index in array data from our service
    this.currentIndex = index;
    //init our edit form
    this.forms.edit = this.formBuilder.group({
      name: [item?.name, Validators.required],
      first_name: [item?.first_name, Validators.required],
      user_type_id: [item.user_type_id, Validators.required],
      gender_id: [item?.gender_id, Validators.required],
      // country_id: [item?.country_id, Validators.required],
      // city_id: [item?.city_id],
      // address: [item?.address],
      // phone: [item?.phone, Validators.required],
      // whatsapp: [item?.whatsapp],
    });

    this.utilService.getCities(item.country_id);

    this.service.toggleModal('#modal__form');
  }

  edit() {
    let formValue = this.forms.edit.value;
    this.requesting = true;
    this.service
      .put(this.service.getServerUrl() + '/' + this.currentItem.id, formValue)
      .subscribe(
        (res: any) => {
          if (res.success) {
            this.service.edit(res.data, this.currentIndex);
            this.service.notify('success', 'SUCCESS');
            this.service.toggleModal('#modal__form');
            this.currentItem = null;
            this.requesting = false;
          } else {
            this.service.notify('error', 'ERROR');
            this.requesting = false;
          }
        },
        (error) => {
          this.service.notify('error', 'serverError');
          this.requesting = false;
        }
      );
  }

  initAccountForm(item: any, index: number) {
    // destroy all previous forms
    this.destroyPreviousForms();
    this.cdRef.detectChanges();
    //set Modal Title Form
    this.modalTitle = 'Création du compte de ' + item?.first_name;
    //save current item
    this.currentItem = item;
    //save current item index in array data from our service
    this.currentIndex = index;

    this.forms.compte = this.formBuilder.group({
      email: [null, [Validators.required, Validators.email]],
      password: [null, Validators.required],
    });

    this.service.toggleModal('#modal__form');
  }

  compte() {
    const formValue = this.forms.compte.value;
    formValue.user_type_id = this.currentItem?.user_type?.id;
    formValue.user_id = this.currentItem?.id;
    formValue.etat_id = 3;
    this.requesting = true;
    this.service.post('create-account-from-backoffice', formValue).subscribe(
      (res: any) => {
        if (res.success) {
          this.SOURCE.data.data[this.currentIndex].compte = res.data;
          this.service.setData(this.SOURCE);
          this.service.notify('success', 'SUCCESS');
          this.service.toggleModal('#modal__form');
        } else {
          this.service.notify('info', res.message, true, 10000);
        }
        this.requesting = false;
      },
      (error) => {
        this.service.notify('error', 'serverError');
        this.requesting = false;
      }
    );
  }

  initMailForm(item: any, index: number) {
    // destroy all previous forms
    this.destroyPreviousForms();
    this.cdRef.detectChanges();
    //set Modal Title Form
    this.modalTitle = "Modification de l'email de " + item?.first_name;
    //save current item
    this.currentItem = item;
    //save current item index in array data from our service
    this.currentIndex = index;

    this.forms.mail = this.formBuilder.group({
      email: [item?.compte?.email, Validators.required],
    });

    this.service.toggleModal('#modal__form');
  }

  mail() {
    const formValue = this.forms.mail.value;
    this.requesting = true;

    this.service
      .put('edit-mail-from-admin/' + this.currentItem?.compte?.id, formValue)
      .subscribe(
        (res: any) => {
          if (res.success) {
            this.SOURCE.data.data[this.currentIndex].compte = res.data;
            this.service.setData(this.SOURCE);
            this.service.notify('success', 'SUCCESS');
            this.service.toggleModal('#modal__form');
          } else {
            this.service.notify('info', res.message, true, 10000);
          }
          this.requesting = false;
        },
        (error) => {
          this.service.notify('error', 'serverError');
          this.requesting = false;
        }
      );
  }

  initPasswordForm(item: any, index: number) {
    // destroy all previous forms
    this.destroyPreviousForms();
    this.cdRef.detectChanges();
    //set Modal Title Form
    this.modalTitle = 'Configuration du mot de passe de ' + item?.first_name;
    //save current item
    this.currentItem = item;
    //save current item index in array data from our service
    this.currentIndex = index;

    this.forms.password = this.formBuilder.group({
      password: [null, Validators.required],
    });

    this.service.toggleModal('#modal__form');
  }

  password() {
    const formValue = this.forms.password.value;
    this.requesting = true;
    this.service
      .put(
        'edit-password-from-admin/' + this.currentItem?.compte?.id,
        formValue
      )
      .subscribe(
        (res: any) => {
          if (res.success) {
            this.SOURCE.data.data[this.currentIndex].compte = null;
            this.service.notify('success', 'passwordReseted', true, 10000);
            this.service.toggleModal('#modal__form');
          } else {
            this.service.notify('info', res.message, true, 10000);
          }

          this.requesting = false;
        },
        (error) => {
          this.service.notify('error', 'serverError');
          this.requesting = false;
        }
      );
  }

  initEtatForm(item: any, index: number, etat_id: number) {
    this.currentItem = item;
    this.currentIndex = index;
    this.etat(etat_id);
  }

  etat(etat_id: number) {
    let formValue = { etat_id: etat_id };
    this.requesting = true;

    this.service
      .put('edit-etat-from-admin/' + this.currentItem?.compte?.id, formValue)
      .subscribe(
        (res: any) => {
          if (res.success) {
            this.SOURCE.data.data[this.currentIndex].compte = res.data;
            this.service.setData(this.SOURCE);
            this.service.notify('success', 'SUCCESS');
          } else {
            this.service.notify('info', res.message, true, 10000);
          }
          this.requesting = false;
        },
        (error) => {
          this.service.notify('error', 'serverError');
          this.requesting = false;
        }
      );
  }

  private destroyPreviousForms() {
    this.forms.add = null;
    this.forms.edit = null;
    this.forms.compte = null;
    this.forms.mail = null;
    this.forms.password = null;
  }
}

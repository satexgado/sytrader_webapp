import { SearchService } from 'src/app/services/base/search.service';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { BaseComponent } from 'src/app/shared-module/base.component';
import { FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { UtilService } from 'src/app/services/config/util.service';
import { CustomerService } from 'src/app/services/sales/customer.service';

@Component({
  selector: 'app-customer',
  templateUrl: './customer.component.html',
  styleUrls: ['./customer.component.css']
})
export class CustomerComponent extends BaseComponent implements OnInit {

  constructor(
    public service: CustomerService,
    public searchService: SearchService,
    public utilService: UtilService,
    private formBuilder: FormBuilder,
    private routeObserver: ActivatedRoute,
    private cdRef: ChangeDetectorRef
  ) {
    super(service, 'sales/customer', '', routeObserver);
  }

  ngOnInit() {
    super.ngOnInit();

    this.service.setPageTitle('Clients');

    // UNIVERSAL SEARCH
    this.searchService.activeComponent = 'customer';
    this.searchService.searchSubject.subscribe((searchKeyword: string) => {
      if (this.searchService.activeComponent == 'customer') {
        // trigger when searchKeyword is deleted inside input, so we reset origin data
        if (searchKeyword == 'RESET-ORGIN-DATA') {
          this.service.goTo(this.localUrl);
        } else if (!/^ *$/.test(searchKeyword) && searchKeyword.length) {
          // trigger when searchKeyword is correct and valid, so we can search data
          this.service.goTo(this.localUrl + '/search/' + searchKeyword);
        }
      }
    });


  }

  initAddForm() {
    this.destroyPreviousForms();
    this.cdRef.detectChanges();
    this.modalTitle = 'Nouveau client';
    this.forms.add = this.formBuilder.group({
      name: [null, Validators.required],
      first_name: [null, Validators.required],
      currency_id: [null, Validators.required],
      phone: [null, Validators.required],
      address: [null, Validators.required],
    });

    this.service.toggleModal('#modal__form');
  }

  add() {
    const formValue = this.forms.add.value;
    formValue.user_type_id = 4;
    this.requesting = true;
    this.service.post(this.service.getServerUrl(), formValue).subscribe(
      (res: any) => {
        if (res.success) {
          this.utilService.getCustomers();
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
      // currency_id: [item?.currency_id, Validators.required],
      phone: [item?.phone, Validators.required],
      address: [item?.address, Validators.required]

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
            this.utilService.getCustomers();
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


  private destroyPreviousForms() {
    this.forms.add = null;
    this.forms.edit = null;
  }
}


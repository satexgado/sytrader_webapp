import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { BaseComponent } from 'src/app/shared-module/base.component';
import { FormBuilder, FormGroup, Validators, Form } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { SearchService } from 'src/app/services/base/search.service';
import { CountryService } from 'src/app/services/localisation/country.service';

@Component({
  selector: 'app-country',
  templateUrl: './country.component.html',
  styleUrls: ['./country.component.css']
})
export class CountryComponent extends BaseComponent implements OnInit {
  constructor(
    public service: CountryService,
    public searchService: SearchService,
    private formBuilder: FormBuilder,
    private routeObserver: ActivatedRoute,
    private cdRef: ChangeDetectorRef
  ) {
    super(service, '/config/country', '', routeObserver);
  }

  ngOnInit() {
    super.ngOnInit();

    this.service.setPageTitle('Pays');

    // UNIVERSAL SEARCH
    this.searchService.show = true;
    this.searchService.activeComponent = 'pays';
    this.searchService.searchSubject.subscribe((searchKeyword: string) => {
      if (this.searchService.activeComponent == 'pays') {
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
    this.modalTitle = 'Nouveau pays';
    this.forms.add = this.formBuilder.group({
      name: [null, Validators.required],
      code: [null, Validators.required],
      indicatif: [null, [Validators.required, Validators.min(1)]],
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
          this.service.notify('success', 'SUCCESS');
          this.forms.add.reset();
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

  initEditForm(item: any, index: number) {
    this.currentItem = item;
    this.currentIndex = index;
    this.destroyPreviousForms();
    this.cdRef.detectChanges();
    //set Modal Title Form
    this.modalTitle = "Modification du pays";
    //init our edit form
    this.forms.edit = this.formBuilder.group({
      name: [this.currentItem.name, Validators.required],
      code: [this.currentItem.code, Validators.required],
      indicatif: [this.currentItem.indicatif, [Validators.required, Validators.min(1)]],
    });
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

  showDetails(item) {
    this.currentItem = item;
    this.service.toggleModal('#modal__details');
  }

  private destroyPreviousForms() {
    this.forms.add = null;
    this.forms.edit = null;
  }
}


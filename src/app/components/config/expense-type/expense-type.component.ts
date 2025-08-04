import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { BaseComponent } from 'src/app/shared-module/base.component';
import { FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { SearchService } from 'src/app/services/base/search.service';
import { ExpenseTypeService } from 'src/app/services/config/expense-type.service';
import { UtilService } from 'src/app/services/config/util.service';

@Component({
  selector: 'app-expense-type',
  templateUrl: './expense-type.component.html',
  styleUrls: ['./expense-type.component.css']
})
export class ExpenseTypeComponent extends BaseComponent implements OnInit {
  constructor(
    public service: ExpenseTypeService,
    public searchService: SearchService,
    public utilService: UtilService,
    private formBuilder: FormBuilder,
    private routeObserver: ActivatedRoute,
    private cdRef: ChangeDetectorRef
  ) {
    super(service, '/config/expense-type', '', routeObserver);
  }

  ngOnInit() {
    super.ngOnInit();

    this.service.setPageTitle('Types de decaissements');

    // DISABLE EARCH
    this.searchService.show = false;
  }

  initAddForm() {
    this.destroyPreviousForms();
    this.cdRef.detectChanges();
    this.modalTitle = 'Nouveau type de dépense';
    this.forms.add = this.formBuilder.group({
      name: [null, Validators.required]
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
          //UPDATE EXPENSE TYPES ELSEWHERE
          this.utilService.getExpenseTypes();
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
    this.modalTitle = "Edition d'un type de dépense";
    //init our edit form
    this.forms.edit = this.formBuilder.group({
      name: [this.currentItem.name, Validators.required]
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
            //UPDATE EXPENSE TYPES ELSEWHERE
            this.utilService.getExpenseTypes();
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


import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { BaseComponent } from 'src/app/shared-module/base.component';
import { FormBuilder, FormGroup, Validators, Form } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { SearchService } from 'src/app/services/base/search.service';
import { FileConfig } from 'src/app/shared-module/file-manager/file.config';
import { CategorieService } from 'src/app/services/config/categorie.service';
import { UtilService } from 'src/app/services/config/util.service';

declare var $: any;

@Component({
  selector: 'app-categorie',
  templateUrl: './categorie.component.html',
  styleUrls: ['./categorie.component.css']
})
export class CategorieComponent extends BaseComponent implements OnInit {
  fileConfig: FileConfig;
  sections: any[] = [];

  constructor(
    public service: CategorieService,
    public utilService: UtilService,
    public searchService: SearchService,
    private formBuilder: FormBuilder,
    private routeObserver: ActivatedRoute,
    private cdRef: ChangeDetectorRef
  ) {
    super(service, '/config/category', '', routeObserver);
  }

  ngOnInit() {
    super.ngOnInit();
    this.service.setPageTitle('Catégories');

    // UNIVERSAL SEARCH
    this.searchService.activeComponent = 'categorie';
    this.searchService.searchSubject.subscribe((searchKeyword: string) => {
      if (this.searchService.activeComponent == 'categorie') {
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
    this.modalTitle = 'Nouvelle catégorie';
    this.forms.add = this.formBuilder.group({
      parent_id: [null],
      name: [null, Validators.required],
      reference: [null]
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
          //UPDATE CATEGORIES USED ELSEWHERE
          this.utilService.getCategories();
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
    this.modalTitle = 'Modification de la catégorie';
    //init our edit form
    this.forms.edit = this.formBuilder.group({
      parent_id: [item?.parent?.id],
      name: [this.currentItem.name, Validators.required],
      reference: [item?.reference]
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
            //UPDATE CATEGORIES USED ELSEWHERE
            this.utilService.getCategories();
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

  editImage(item: any) {
    this.fileConfig.parent_id = item.id;
    this.currentItem = item;
    this.service.toggleModal('#modal__file');
  }

  private destroyPreviousForms() {
    this.forms.add = null;
    this.forms.edit = null;
  }

}


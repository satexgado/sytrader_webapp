import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { BaseComponent } from 'src/app/shared-module/base.component';
import { FormBuilder, FormGroup, Validators, Form } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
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

  sortColumn: string;
  sortDirection: 'asc' | 'desc';
  hoveredColumn: string | null = null;

  sortByColumn(column: string, direction: 'asc' | 'desc') {
    // Get current query parameters
    const currentQueryParams = { ...this.routeObserver.snapshot.queryParams };
    
    // Determine if we're toggling the same column
    const isSameColumn = this.sortColumn === column;
    
    // Determine the new direction
    let newDirection: 'asc' | 'desc';
    
    if (isSameColumn) {
      // Toggle direction if clicking the same column
      newDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      // Use the provided direction for new columns
      newDirection = direction;
    }
    
    // Update the order parameter
    const orderValue = `${column}-${newDirection}`;
    
    // Update component state
    this.sortColumn = column;
    this.sortDirection = newDirection;
    
    // Navigate with updated query parameters
    this.router.navigate([this.localUrl], { 
      queryParams: { 
        ...currentQueryParams, 
        order: orderValue 
      },
      queryParamsHandling: 'merge'
    });
  }

  private parseSortParam(sortParam: string): void {
    const [column, direction] = sortParam.split('-');
    this.sortColumn = column;
    this.sortDirection = direction === 'desc' ? 'desc' : 'asc'; // Default to 'asc' if invalid
  }

  constructor(
    public service: CategorieService,
    public utilService: UtilService,
    public searchService: SearchService,
    private formBuilder: FormBuilder,
    private routeObserver: ActivatedRoute,
    private router: Router,
    private cdRef: ChangeDetectorRef
  ) {
    super(service, '/config/category', '', routeObserver);
  }

  ngOnInit() {
    super.ngOnInit();
    this.service.setPageTitle('Catégories');

    this.activatedRoute.queryParamMap.subscribe((param: any) => {
      if (param.has('order')) {
        this.parseSortParam(param.get('order'));
      } else {
        this.sortColumn = null;
        this.sortDirection = null;
      }
    });

    // UNIVERSAL SEARCH
    this.searchService.show = true; // la page se sert de la recherche de l'en-tête
    this.searchService.activeComponent = 'categorie';
    this.searchService.searchSubject.subscribe((searchKeyword: string) => {
      if (this.searchService.activeComponent == 'categorie') {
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
        this.service.notifyError(error);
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
          this.service.notifyError(error);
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


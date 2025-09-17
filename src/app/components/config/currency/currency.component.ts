import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { BaseComponent } from 'src/app/shared-module/base.component';
import { FormBuilder, FormGroup, Validators, Form } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { SearchService } from 'src/app/services/base/search.service';
import { FileConfig } from 'src/app/shared-module/file-manager/file.config';
import { UtilService } from 'src/app/services/config/util.service';
import { CurrencyService } from 'src/app/services/config/currency.service';
import { positiveNumberValidator } from 'src/app/shared-module/validator/positive-number.validator';

@Component({
  selector: 'app-currency',
  templateUrl: './currency.component.html',
  styleUrls: ['./currency.component.css']
})
export class CurrencyComponent extends BaseComponent implements OnInit {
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
    public service: CurrencyService,
    public utilService: UtilService,
    public searchService: SearchService,
    private formBuilder: FormBuilder,
    private routeObserver: ActivatedRoute,
    private router: Router,
    private cdRef: ChangeDetectorRef
  ) {
    super(service, 'config/currency', '', routeObserver);
  }

  ngOnInit() {
    super.ngOnInit();
   this.activatedRoute.queryParamMap.subscribe((param: any) => {
      if (param.has('order')) {
        this.parseSortParam(param.get('order'));
      } else {
        this.sortColumn = null;
        this.sortDirection = null;
      }
    });
    this.service.setPageTitle('Devises');
    // DISABLE SEARCH
    this.searchService.show = false;
  }

  initAddForm() {
    this.destroyPreviousForms();
    this.cdRef.detectChanges();
    this.modalTitle = 'Nouvelle devise';
    this.forms.add = this.formBuilder.group({
      code: [null, Validators.required],
      name: [null, Validators.required],
      symbol: [null, Validators.required],
      exchange_rate: [null, [Validators.required, positiveNumberValidator()]],
      value: [1, [Validators.required, Validators.min(1)]]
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
          //UPDATE CURRENCIES USED ELSEWHERE
          this.utilService.getCurrencies();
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
    this.modalTitle = 'Modification de la devise';
    //init our edit form
    this.forms.edit = this.formBuilder.group({
      code: [item.code, Validators.required],
      name: [item.name, Validators.required],
      symbol: [item.symbol, Validators.required],
      exchange_rate: [item.exchange_rate, [Validators.required, positiveNumberValidator()]],
      value: [item.value, [Validators.required, Validators.min(1)]]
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
            //UPDATE CURRENCIES USED ELSEWHERE
            this.utilService.getCurrencies();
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


  setDefaultCurrency(currency_id: number, index: number) {
    const formValue = { value: currency_id };
    this.requestings['default' + index] = true;
    this.service
      .put('setting/1', formValue)
      .subscribe(
        (res: any) => {
          if (res.success) {
            this.init();
            this.utilService.getDefaultCurrency();
            this.service.notify('success', 'SUCCESS');
            this.requestings['default' + index] = false;
          } else {
            this.service.notify('error', 'ERROR');
            this.requestings['default' + index] = false;
          }
        },
        (error) => {
          this.service.notify('error', 'serverError');
          this.requestings['default' + index] = false;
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


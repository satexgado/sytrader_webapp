import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { BaseComponent } from 'src/app/shared-module/base.component';
import { FormBuilder, FormControl, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { SearchService } from 'src/app/services/base/search.service';
import { UtilService } from 'src/app/services/config/util.service';
import { ExpenseService } from 'src/app/services/finance/expense.service';

declare var $: any;

@Component({
  selector: 'app-expenses',
  templateUrl: './expenses.component.html',
  styleUrls: ['./expenses.component.css']
})
export class ExpensesComponent extends BaseComponent implements OnInit {

  STATS: any = null;
  expense_category_id: number = 0;
  origin_fund: any;
  destination_fund: any;
  selected_amount: number;
  converted_amount: number = 0;
  origin_is_fund = false;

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
    public service: ExpenseService,
    public utilService: UtilService,
    public searchService: SearchService,
    private formBuilder: FormBuilder,
    private routeObserver: ActivatedRoute,
    private router: Router,
    private cdRef: ChangeDetectorRef
  ) {
    super(service, 'finance/expense', '', routeObserver);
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
    this.service.setPageTitle('Dépenses');

    // UNIVERSAL SEARCH
    this.searchService.show = true;
    this.searchService.activeComponent = 'expense';
    this.searchService.searchSubject.subscribe((searchKeyword: string) => {
      if (this.searchService.activeComponent == 'expense') {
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

    this.get_stat();
  }

  get_stat() {
    this.service.get('expense/resume').subscribe(
      (res: any) => {
        this.STATS = res.data;
      }
    );
  }

  /** Catégorie « transfert entre caisses » : reconnue par sa nature, pas par son numéro. */
  get transferCategoryId(): number {
    const types: any[] = this.utilService.EXPENSE_TYPES || [];
    return (types.find((item: any) => item?.nature === 'transfer') || types.find((item: any) => /transfert/i.test(item?.name || '')))?.id;
  }

  /** Catégories proposées pour une dépense : toutes, sauf le transfert (il a son propre bouton). */
  get expenseCategories(): any[] {
    return (this.utilService.EXPENSE_TYPES || []).filter((item: any) => item?.id != this.transferCategoryId);
  }

  get isTransfer(): boolean {
    return !!this.expense_category_id && this.expense_category_id == this.transferCategoryId;
  }

  /** Nouvelle dépense ; avec « transfer », transfert entre caisses. La caisse de la boutique est choisie par défaut. */
  initAddForm(transfer = false) {
    this.destroyPreviousForms();
    this.cdRef.detectChanges();
    this.modalTitle = transfer ? 'Transfert entre caisses' : 'Nouvelle dépense';
    const shopCurrency = this.utilService.CURRENCIES?.find((item: any) => item.id == this.utilService.DEFAULT_CURRENCY?.currency?.id);
    this.forms.add = this.formBuilder.group({
      expense_category_id: [transfer ? this.transferCategoryId : null, Validators.required],
      amount: [null, [Validators.required, Validators.min(1)]],
      currency_id: [shopCurrency ? shopCurrency.id : null, Validators.required],
      period: [this.service.today(), Validators.required],
      description: [null]
    });
    if (shopCurrency) {
      this.onSelectFundOrigin(shopCurrency.id);
    }
    if (transfer) {
      this.onSelectExpenseCategory(this.transferCategoryId);
    }
    this.service.toggleModal('#modal__form');
  }

  // AFFICHE LE CHAMP QUI PERMET D'INDIQUER LA CAISSE DE DESTINATION DANS LE CAS D'UN TRANSFERT DE FOND
  onSelectExpenseCategory($event: any) {
    this.expense_category_id = $event?.target?.value ?? $event;
    if (this.isTransfer) {
      this.forms.add.addControl('fund_id', new FormControl(null, Validators.required));
    }
    else {
      if (this.forms.add.get('fund_id')) {
        this.forms.add.removeControl('fund_id');
      }
    }
  }

  onSelectFundOrigin($event: any) {
    let selected_fund_id: number = $event?.target?.value || $event;
    if (selected_fund_id) {
      if (selected_fund_id < 0) {
        selected_fund_id = selected_fund_id * (-1);
        this.origin_fund = this.utilService.FUNDS_LIST.find(item => item?.id == selected_fund_id);
        this.origin_is_fund = true;
      }
      else {
        this.origin_fund = this.utilService.CURRENCIES.find(item => item?.id == selected_fund_id);
        this.origin_fund.currency_id = this.origin_fund.id;
        this.origin_is_fund = false;
      }
      this.convertAmountToSelectedCurrency();
    }
  }

  onSelectFundDestination($event: any) {
    if ($event?.target?.value) {
      this.destination_fund = this.utilService.FUNDS_LIST.find(item => item?.id == $event.target.value);
      this.convertAmountToSelectedCurrency();
    }
  }

  onSettingAmount($event: any) {
    this.selected_amount = $event?.target?.value
    this.convertAmountToSelectedCurrency();
  }

  convertAmountToSelectedCurrency() {
    if (this.selected_amount && this.origin_fund && this.destination_fund) {
      this.converted_amount = parseFloat(this.utilService.convertToAnyCurrency(this.origin_fund.currency_id, this.selected_amount, this.destination_fund.currency_id).toFixed(2));
    }
  }


  add() {
    const formValue = this.forms.add.value;

    // on verifie si le montant saisi est disponible dans la caisse sélectionnée
    if (formValue.amount > this.origin_fund.balance) {
      this.service.create_notification('simple', 'Désolé, le montant saisi n\'est pas disponible dans la caisse', true, 7000);
      return 0;
    }

    //dans le cas d'un transfert de fond : les deux caisses doivent être différentes (une caisse principale est une
    // devise, une caisse créée est un « fund » : leurs numéros ne se comparent que si l'origine est une caisse créée)
    if (this.isTransfer) {
      if (this.origin_is_fund && this.destination_fund?.id == this.origin_fund.id) {
        this.service.create_notification('simple', 'Désolé, les caisses doivent etre differentes', true, 7000);
        return 0;
      }
      formValue.currency_id = this.origin_fund.currency_id;
      //set transfer fund item
      formValue.fund_item = {
        fund_id: this.destination_fund.id,
        balance: this.converted_amount
      }
      delete (formValue.fund_id);
    }

    //dans le cas où une caisse créée est sélectionnée
    if (formValue.currency_id < 0) {
      formValue.currency_id = this.origin_fund.currency_id;
      formValue.fund_id = this.origin_fund.id;
    }

    this.requesting = true;
    this.service.post(this.service.getServerUrl(), formValue).subscribe(
      (res: any) => {
        if (res.success) {
          this.service.add(res.data);
          this.get_stat();
          this.utilService.getFundList();
          this.utilService.getCurrencies();
          this.service.notify('success', 'SUCCESS');
          this.service.toggleModal('#modal__form');
          this.destroyPreviousForms();
          this.cdRef.detectChanges();
          this.requesting = false;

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
    this.modalTitle = 'Modification de la dépense';
    //init our edit form
    this.forms.edit = this.formBuilder.group({
      expense_category_id: [item.expense_category_id, Validators.required],
      amount: [item.amount, [Validators.required, Validators.min(1)]],
      period: [item.period, Validators.required],
      description: [item.description]
    });
    //si la modfication concerne un decaissement depuis une caisse créée
    if (item?.fund_id) {
      this.forms.edit.addControl('currency_id', new FormControl((item.fund_id * (-1)), Validators.required));
      this.onSelectFundOrigin((item.fund_id * (-1)));
    }
    else {
      this.forms.edit.addControl('currency_id', new FormControl(item.currency_id, Validators.required));
      this.onSelectFundOrigin(item.currency_id);
    }
    this.service.toggleModal('#modal__form');
  }

  edit() {
    let formValue = this.forms.edit.value;
    // on verifie si le montant saisi est disponible dans la caisse sélectionnée
    if (formValue.amount > this.origin_fund.balance) {
      this.service.create_notification('simple', 'Désolé, le montant saisi n\'est pas disponible dans la caisse', true, 7000);
      return 0;
    }

    //dans le cas où une caisse créée est sélectionnée
    if (formValue.currency_id < 0) {
      formValue.currency_id = this.origin_fund.currency_id;
      formValue.fund_id = this.origin_fund.id;
    }

    //dans le cas où l'élément à modifier concerne un decaissement dans une caisse créée
    if (this.currentItem?.fund_id) {
      formValue.old_fund = {
        amount: this.currentItem.amount,
        id: this.currentItem?.fund_id
      }
    }

    this.requesting = true;
    this.service
      .put(this.service.getServerUrl() + '/' + this.currentItem.id, formValue)
      .subscribe(
        (res: any) => {
          if (res.success) {
            this.service.edit(res.data, this.currentIndex);
            //UPDATE DEPENDING DATA
            this.get_stat();
            this.utilService.getFundList();
            this.utilService.getCurrencies();
            this.service.notify('success', 'SUCCESS');
            this.service.toggleModal('#modal__form');
            this.destroyPreviousForms();
            this.cdRef.detectChanges();
            this.currentItem = null;
            this.requesting = false;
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

  private destroyPreviousForms() {
    this.forms.add = null;
    this.forms.edit = null;
    this.expense_category_id = 0;
    this.origin_fund = null;
    this.origin_is_fund = false;
    this.destination_fund = null;
    this.selected_amount = null;
    this.converted_amount = 0;
  }

}



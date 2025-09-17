import { SearchService } from 'src/app/services/base/search.service';
import { Component, OnInit } from '@angular/core';
import { BaseComponent } from 'src/app/shared-module/base.component';
import { FormBuilder, FormGroup, Validators, Form } from '@angular/forms';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { UtilService } from 'src/app/services/config/util.service';
import { InventoryService } from 'src/app/services/stock/inventory.service';
import { BaseService } from 'src/app/services/base/base.service';
import { take } from 'rxjs/operators';
import { ExcelService } from 'src/app/services/base/excel.service';
import { packageQuantityOnTotalProductPipe } from 'src/app/pipes/package-quantity-on-total-product.pipe';
import { MoneyPipe } from 'src/app/pipes/money.pipe';

@Component({
  selector: 'app-inventory',
  templateUrl: './inventory.component.html',
  styleUrls: ['./inventory.component.css'],
  providers:[packageQuantityOnTotalProductPipe, MoneyPipe]
})
export class InventoryComponent  extends BaseComponent implements OnInit {
  inventoryService = new BaseService(`inventory`);
  loadingExcel = false;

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
    public service: InventoryService,
    public searchService: SearchService,
    public utilService: UtilService,
    private formBuilder: FormBuilder,
    private routeObserver: ActivatedRoute,
    private router: Router,
    private packagePipe: packageQuantityOnTotalProductPipe,
    private excelService: ExcelService,
  ) {
    super(service, 'stock/inventory', '', routeObserver);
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
    this.service.setPageTitle('Inventaire');

    // UNIVERSAL SEARCH
    this.searchService.show = true;
    this.searchService.activeComponent = 'inventory';
    this.searchService.searchSubject.subscribe((searchKeyword: string) => {
      if (this.searchService.activeComponent == 'inventory') {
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

  onExport() {
    this.loadingExcel = true;
    this.inventoryService.dataSubject.pipe(take(1)).subscribe((data) => {
      if (!(data)) return;
      const exportData = data.data.map(article => {
        let total = '0';
        
        if(article?.children_count) {
          total = `${article?.stock} pcs`;
        }

        if(!article?.children_count && article?.magazin_stock) {
          total = `${this.packagePipe.transform(article.magazin_stock,article.article_per_package)} cts`;
        }

        return {
          'ARTICLE': `${article.name}`,
          'EN ENTREPOT': article?.children_count ? '--' : `${this.packagePipe.transform(article.stock,article.article_per_package)} cts`,
          'EN MAGAZIN': total,
          'DEFECTUEUX': `${article?.bad_items} pcs`,
        }
      });
      this.excelService.exportToExcel(exportData, 'Inventaire');
      this.baseService.closeModal('#confirmModal');
      this.loadingExcel = false;
    });

    this.inventoryService.init(this.inventoryService.getServerUrl()+ '/all', this.getDataAnyway);

  }
}



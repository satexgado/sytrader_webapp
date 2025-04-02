import { SearchService } from 'src/app/services/base/search.service';
import { Component, OnInit } from '@angular/core';
import { BaseComponent } from 'src/app/shared-module/base.component';
import { FormBuilder, FormGroup, Validators, Form } from '@angular/forms';
import { ActivatedRoute, ParamMap } from '@angular/router';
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
    let url: string = '';
    if (this.sortColumn == column && this.sortDirection == direction) {
      url = '/stock/inventory/sort/' + column + '-desc';
      this.sortDirection = 'desc';
    }
    else {
      url = '/stock/inventory/sort/' + column + '-asc';
      this.sortDirection = 'asc';
    }
    this.service.goTo(url);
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
    private packagePipe: packageQuantityOnTotalProductPipe,
    private excelService: ExcelService,
  ) {
    super(service, 'stock/inventory', '', routeObserver);
  }

  ngOnInit() {
    super.ngOnInit();

    this.service.setPageTitle('Inventaire');

    // UNIVERSAL SEARCH
    this.searchService.show = true;
    this.searchService.activeComponent = 'inventory';
    this.searchService.searchSubject.subscribe((searchKeyword: string) => {
      if (this.searchService.activeComponent == 'inventory') {
        // trigger when searchKeyword is deleted inside input, so we reset origin data
        if (searchKeyword == 'RESET-ORGIN-DATA') {
          this.service.goTo(this.localUrl);
        } else if (!/^ *$/.test(searchKeyword) && searchKeyword.length) {
          // trigger when searchKeyword is correct and valid, so we can search data
          this.service.goTo(this.localUrl + '/search/' + searchKeyword);
        }
      }
    });

    this.routeObserver.paramMap.subscribe((params: ParamMap) => {
          const sortParam = params.get('sort_by');
          if (sortParam) {
            this.parseSortParam(sortParam);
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



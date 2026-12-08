import { SearchService } from 'src/app/services/base/search.service';
import { ChangeDetectorRef, Component, OnInit, ViewChild } from '@angular/core';
import { BaseComponent } from 'src/app/shared-module/base.component';
import { FormBuilder, FormGroup, Validators, Form } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { UtilService } from 'src/app/services/config/util.service';
import { EntranceService } from 'src/app/services/stock/entrance.service';
import readXlsxFile from 'read-excel-file';
import { ExcelService } from 'src/app/services/base/excel.service';

/** Une ligne de livraison : un article, ses cartons reçus, son prix d'achat et ses frais (en % du prix d'achat). */
interface DeliveryLine {
  product: any;
  package_quantity: number;
  buying_price: number;
  additional_fees: number;
}

/** Colonnes du modèle Excel, dans l'ordre. */
const DELIVERY_COLUMNS = ['Article', 'Cartons', "Prix d'achat", 'Frais (%)'];


@Component({
  selector: 'app-product-entrance',
  templateUrl: './product-entrance.component.html',
  styleUrls: ['./product-entrance.component.css']
})
export class ProductEntranceComponent extends BaseComponent implements OnInit {

  dropdownSettings: any = {};
  delivery: { date: string, lines: DeliveryLine[], unknown: string[], fileName: string, tried: boolean } = null;
  readonly deliveryColumns = DELIVERY_COLUMNS;
  @ViewChild('supplierDropdown') supplierDropdown: any;
  @ViewChild('productDropdown') productDropdown: any;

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
    public service: EntranceService,
    public searchService: SearchService,
    public utilService: UtilService,
    private formBuilder: FormBuilder,
    private routeObserver: ActivatedRoute,
    private router: Router,
    private cdRef: ChangeDetectorRef,
    private excelService: ExcelService
  ) {
    super(service, 'stock/entrance', '', routeObserver);
  }

  ngOnInit() {
    super.ngOnInit();

    this.service.setPageTitle('Entrée des produits');
    this.activatedRoute.queryParamMap.subscribe((param: any) => {
      if (param.has('order')) {
        this.parseSortParam(param.get('order'));
      } else {
        this.sortColumn = null;
        this.sortDirection = null;
      }
    });
    this.params.packaging_name = 'Carton';
    // PRODUCT SELECT CONFIG
    this.dropdownSettings = this.utilService.DROPDOWN_SETTINGS;
    this.dropdownSettings.singleSelection = true;
    this.dropdownSettings.closeDropDownOnSelection = true;
    this.dropdownSettings.noDataAvailablePlaceholderText = 'Aucun élément disponible';

    // UNIVERSAL SEARCH
    this.searchService.show = true;
    this.searchService.activeComponent = 'entrance';
    this.searchService.searchSubject.subscribe((searchKeyword: string) => {
      if (this.searchService.activeComponent == 'entrance') {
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

  // LIVRAISON FOURNISSEUR : plusieurs articles dans une seule fenêtre, saisis ou importés d'Excel, envoyés en une fois
  // à « entrance/delivery » (tout ou rien, prix de revient recalculé par le serveur).

  initAddForm() {
    this.delivery = { date: this.service.today(), lines: [], unknown: [], fileName: null, tried: false };
    this.service.toggleModal('#modal__delivery');
  }

  initStockViaExcelImportForm() {
    this.initAddForm();
    setTimeout(() => document.getElementById('deliveryFile')?.click(), 400);
  }

  addLine(product: any, values: any = {}) {
    if (!product) {
      return;
    }
    const known = this.delivery.lines.find((line: DeliveryLine) => line.product.id == product.id);
    if (known && !values.package_quantity) {
      this.focusLine(this.delivery.lines.indexOf(known));
      return;
    }
    this.delivery.lines.push({
      product,
      package_quantity: values.package_quantity ?? null,
      buying_price: values.buying_price ?? (product.buying_price != null ? Number(product.buying_price) : null),
      additional_fees: values.additional_fees ?? 0,
    });
    if (!values.package_quantity) {
      this.focusLine(this.delivery.lines.length - 1);
    }
  }

  removeLine(index: number) {
    this.delivery.lines.splice(index, 1);
  }

  private focusLine(index: number) {
    setTimeout(() => (document.getElementById('delivery-qty-' + index) as HTMLInputElement)?.focus(), 50);
  }

  currencyOf(product: any): string {
    return this.utilService.CURRENCIES?.find((item: any) => item.id == product?.buying_currency_id)?.symbol || '';
  }

  pieces(line: DeliveryLine): number {
    return (Number(line.package_quantity) || 0) * (Number(line.product.article_per_package) || 1);
  }

  /** Aperçu du prix de revient moyen ; le serveur fait le calcul qui compte, avec la même formule. */
  estimatedCost(line: DeliveryLine): number | null {
    const received = this.pieces(line);
    if (!received || line.buying_price == null || line.buying_price === ('' as any)) {
      return null;
    }
    const stock = Math.max(0, Number(line.product.stock) || 0);
    const unit = Number(line.buying_price) * (1 + (Number(line.additional_fees) || 0) / 100);
    const old = line.product.cost_price != null ? Number(line.product.cost_price) : unit;
    return Math.round(((old * stock + received * unit) / (stock + received)) * 100) / 100;
  }

  lineIsValid(line: DeliveryLine): boolean {
    return Number(line.package_quantity) >= 1 && Number.isInteger(Number(line.package_quantity))
      && line.buying_price != null && (line.buying_price as any) !== '' && Number(line.buying_price) >= 0
      && Number(line.additional_fees) >= 0;
  }

  get deliveryValid(): boolean {
    return !!this.delivery?.date && this.delivery.lines.length > 0 && this.delivery.lines.every((line) => this.lineIsValid(line));
  }

  get deliveryPieces(): number {
    return (this.delivery?.lines || []).reduce((sum: number, line: DeliveryLine) => sum + this.pieces(line), 0);
  }

  saveDelivery() {
    this.delivery.tried = true;
    if (!this.deliveryValid || this.requesting) {
      return;
    }
    const body = {
      entrance_date: this.delivery.date,
      lines: this.delivery.lines.map((line: DeliveryLine) => ({
        product_id: line.product.id,
        package_quantity: Number(line.package_quantity),
        buying_price: Number(line.buying_price),
        additional_fees: Number(line.additional_fees) || 0,
      })),
    };
    this.requesting = true;
    this.service.post(this.service.getServerUrl() + '/delivery', body).subscribe(
      (res: any) => {
        this.requesting = false;
        if (res.success) {
          const count = body.lines.length;
          this.service.toggleModal('#modal__delivery');
          this.delivery = null;
          this.init();
          this.utilService.getProducts();
          this.service.create_notification('success', count > 1 ? `Livraison enregistrée : ${count} articles.` : 'Livraison enregistrée.', true, 5000);
        } else {
          this.service.notify('error', 'ERROR');
        }
      },
      (error) => {
        this.requesting = false;
        this.service.notifyError(error);
      }
    );
  }

  /** Modèle Excel prérempli avec les articles de la boutique : on garde les lignes livrées et on remplit « Cartons ». */
  downloadTemplate() {
    const rows = (this.utilService.PRODUCTS || []).map((product: any) => ({
      [DELIVERY_COLUMNS[0]]: product.name,
      [DELIVERY_COLUMNS[1]]: null,
      [DELIVERY_COLUMNS[2]]: product.buying_price != null ? Number(product.buying_price) : null,
      [DELIVERY_COLUMNS[3]]: 0,
    }));
    this.excelService.exportToExcel(rows.length ? rows : [{ [DELIVERY_COLUMNS[0]]: '', [DELIVERY_COLUMNS[1]]: null, [DELIVERY_COLUMNS[2]]: null, [DELIVERY_COLUMNS[3]]: 0 }], 'modele_livraison');
  }

  /** Lit le fichier : colonnes reconnues par leur titre (Article, Cartons, Prix d'achat, Frais), sinon dans cet ordre. */
  importDeliveryFile(event: any) {
    const file: File = event?.target?.files?.[0];
    if (!file) {
      return;
    }
    this.delivery.fileName = file.name;
    this.delivery.unknown = [];
    readXlsxFile(file).then((rows: any[]) => {
      event.target.value = '';
      if (!rows?.length) {
        this.service.create_notification('error', 'Le fichier est vide.', true, 8000);
        return;
      }
      const header = rows[0].map((cell: any) => String(cell ?? '').toLowerCase());
      const col = (words: RegExp, fallback: number) => {
        const found = header.findIndex((title: string) => words.test(title));
        return found >= 0 ? found : fallback;
      };
      const hasHeader = header.some((title: string) => /article|nom|r[ée]f|carton|quantit|prix|frais/.test(title));
      const at = {
        name: col(/article|nom|r[ée]f/, 0),
        qty: col(/carton|quantit/, 1),
        price: col(/prix/, 2),
        fees: col(/frais/, 3),
      };
      let added = 0;
      (hasHeader ? rows.slice(1) : rows).forEach((row: any[]) => {
        const name = String(row[at.name] ?? '').trim();
        const qty = Number(row[at.qty]);
        if (!name || !qty) {
          return; // ligne vide, ou article non livré (cartons vides) : ignorée
        }
        const product = this.findProductByName(name);
        if (!product) {
          this.delivery.unknown.push(name);
          return;
        }
        const price = row[at.price];
        const fees = row[at.fees];
        this.addLine(product, {
          package_quantity: qty,
          buying_price: price != null && price !== '' ? Number(price) : undefined,
          additional_fees: fees != null && fees !== '' ? Number(fees) : 0,
        });
        added++;
      });
      if (!added && !this.delivery.unknown.length) {
        this.service.create_notification('info', 'Aucune ligne à importer : remplissez la colonne « Cartons » des articles livrés.', true, 8000);
      }
    }).catch(() => {
      event.target.value = '';
      this.service.create_notification('error', 'Ce fichier ne peut pas être lu. Utilisez un fichier Excel (.xlsx), par exemple le modèle.', true, 8000);
    });
  }

  private findProductByName(name: string): any {
    const wanted = name.trim().toLowerCase();
    return (this.utilService.PRODUCTS || []).find((product: any) =>
      String(product.name || '').trim().toLowerCase() === wanted || String(product.reference || '').trim().toLowerCase() === wanted);
  }

  whenSelectingProduct(product_item: any) {
    this.params.product = this.utilService.findProduct(product_item.id);
    this.params.currency = this.utilService.findCurrency(this.params.product.buying_currency_id);
    this.params.buying_price = this.params.product.buying_price
    this.setFormControlValue('add', 'buying_price', this.params.buying_price);
    //update calcul
    this.setAverageCostPrice();
  }

  whenSettingBuyingPrice($event: any) {
    this.params.average_price = 0;
    if ($event?.target?.value) {
      this.params.buying_price = $event.target.value;
      //update calcul
      this.setAverageCostPrice();
    }

  }

  whenSettingPackageQuantity($event: any) {
    this.params.average_price = 0;
    if ($event?.target?.value) {
      this.params.package_quantity = $event.target.value;
      //update calcul
      this.setAverageCostPrice();
    }
  }

  whenSettingAdditionalFees($event: any) {
    this.params.average_price = 0;
    if ($event?.target?.value) {
      this.params.additional_fees = $event.target.value;
      //update calcul
      this.setAverageCostPrice();
    }
  }

  setAverageCostPrice() {
    const everything_is_ok = this.params.additional_fees
      && this.params.product
      && this.params.package_quantity
      && this.params.additional_fees;

    if (!this.params.product.stock) {
      this.params.product.stock = 0;
    }

    if (everything_is_ok) {
      const received_quantity: number = parseInt(this.params.package_quantity) * parseInt(this.params.product.article_per_package);
      const new_stock: number = parseInt(this.params.product.stock) + received_quantity;

      this.params.average_price = 0;

      this.params.average_price =
        (
          (
            (parseFloat(this.params.product.cost_price) * parseInt(this.params.product.stock))
            + (received_quantity * parseFloat(this.params.buying_price) * (1 + (parseFloat(this.params.additional_fees) / 100)))
          )
          / new_stock
        ).toFixed(2);

    }


  }


  // MODIFICATION D'UNE ENTRÉE : désactivée à l'écran (*ngIf="false"), laissée telle quelle.

  initEditForm(item: any, index: any) {
    // destroy all previous forms
    this.destroyPreviousForms();
    this.cdRef.detectChanges();
    //set Modal Title Form
    this.modalTitle = "Modification d'une entrée";
    //save current item
    this.currentItem = item;
    //save current item index in array data from our service
    this.currentIndex = index;
    //init our edit form
    this.forms.edit = this.formBuilder.group({
      supplier_id: [item?.supplier_id, Validators.required],
      product: [item?.product?.id, Validators.required],
      buying_price: [item?.buying_price, Validators.required],
      package_quantity: [item?.package_quantity, [Validators.required, Validators.min(1)]],
      additional_fees: [item?.additional_fees, [Validators.required, Validators.min(0)]],
      entrance_date: [item?.entrance_date, Validators.required],
    });
    this.params.product = item.product;
    this.params.package_quantity = item.package_quantity
    this.service.toggleModal('#modal__form');
  }

  edit() {
    let formValue = this.forms.edit.value;
    formValue.product_id = formValue.product.id;
    formValue.article_per_package = this.params.product.article_per_package;
    formValue.total_received_quantity = parseInt(formValue.package_quantity) * parseInt(formValue.article_per_package);
    this.requesting = true;
    this.service
      .put(this.service.getServerUrl() + '/' + this.currentItem.id, formValue)
      .subscribe(
        (res: any) => {
          if (res.success) {
            // this.service.edit(res.data, this.currentIndex);
            this.init();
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
          this.service.notifyError(error);
          this.requesting = false;
        }
      );
  }

  when_closing_form_modal() {
    this.service.toggleModal('#modal__form');
    this.destroyPreviousForms();
    this.cdRef.detectChanges();
  }

  destroyPreviousForms() {
    this.forms.add = null;
    this.forms.edit = null;
    this.params = {};

    
  }

}



import { Component, OnInit, Output, Input, EventEmitter } from '@angular/core';
import { UtilService } from 'src/app/services/config/util.service';

@Component({
  selector: 'app-product-search-input',
  templateUrl: './product-search-input.component.html',
  styleUrls: ['./product-search-input.component.css']
})
export class ProductSearchInputComponent implements OnInit {
  selectedProducts: any[];
  searchKeyword: string; //store search keyword
  @Output() product = new EventEmitter<any>();
  @Input() useLikeInput: boolean;
  @Input() canClear: boolean;
  @Input() set defaultValue(val:string) {
    this.searchKeyword = val;
  };
  @Input() editable: boolean;

  @Input() placeholder: string;

  constructor(public utilService: UtilService) { }

  ngOnInit(): void {
  }

  onSelectProduct(product: any) {
    if (product) {
      this.product.emit(product);
      this.selectedProducts = [];
      if (this.useLikeInput) {
        this.searchKeyword = product.name;
      }
      else{
        this.searchKeyword = null;
      }
    } else if(this.useLikeInput) {
      this.selectedProducts = [];
      this.searchKeyword = null;
      this.product.emit(null);
    }
  }

  onInputChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.value === '' && this.canClear) {
      this.onClearProduct();
    }
  }


  onClearProduct() {
    this.selectedProducts = [];
    this.searchKeyword = null;
    this.product.emit(null);
  }

  onSearchProduct($event: any) {
    this.selectedProducts = [];
    if (!this.searchKeyword?.length) {
      return false;
    }
    //split words and remove spaces between and finaly transfors it into array of strings
    const searchWords: string[] = this.searchKeyword.replace(/\s+/g, ',').toUpperCase().split(',');
    // Perform search and filter result by pertinence
    if (searchWords.length) {
      this.utilService.PRODUCTS.forEach((product: any) => {
        let pertinence: number = this.utilService.searchWordsInsideAstring(product.name, searchWords);
        if (pertinence > 0) {
          product.pertinence = pertinence;
          this.selectedProducts.push(product);
        }
      });

      this.selectedProducts.sort((a, b) => b.pertinence - a.pertinence);
    }

  }


}

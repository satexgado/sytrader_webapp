import {
  Component,
  OnInit,
  Output,
  forwardRef,
  EventEmitter,
  Renderer2,
  Input,
} from '@angular/core';
import { AffectateurService } from 'src/app/services/shared/affectateur.service';
import { debounceTime } from 'rxjs/operators';
import { BehaviorSubject } from 'rxjs';

@Component({
  selector: 'app-affectateur',
  templateUrl: './affectateur.component.html',
  styleUrls: ['./affectateur.component.css'],
})
export class AffectateurComponent implements OnInit {
  @Output() public onSave: EventEmitter<any> = new EventEmitter();

  @Input() params: {
    directUrl: string;
    searchUrl: string;
    multiSelection: boolean;
    renamePattern?: any;
  };

  @Input() keyToReturnAsFinalData: string = 'id';
  @Input() transformdata: { key1: string; key2: string } = null;
  @Input() defaultSelectedItems: any[];

  SOURCE: any; // the data source
  selectedItems: any[];
  requesting = false;
  currentPage: number;
  search = new BehaviorSubject('');
  keyword: string;
  lastKeyword: string;
  constructor(public service: AffectateurService) {}

  ngOnInit() {
    // fire when others components call this plugin
    // and init the plugin to be used

    if (this.params?.directUrl) {
      this.currentPage = this.service.currentPage;
      this.service.setServerUrl(this.params.directUrl);
      this.service.init(this.params.directUrl, true);

      // listening to source data
      // and will update if needed
      this.service.dataSubject.subscribe((res: any) => {
        if (res.success || res.data) {
          this.SOURCE = res;
          // fire if some references in array have to be renamed
          // default are: id for a primary key, and name for libelle
          if (this.params.renamePattern && res.data.data.length) {
            this.SOURCE.data.data = this.service.rename_reference(
              this.SOURCE.data.data,
              this.params.renamePattern
            );
          }
          this.requesting = false;
        }
      });

      // fire when user triggers search
      this.search.pipe(debounceTime(500)).subscribe((keyword: string) => {
        this.service.currentPage = 1;
        this.keyword = keyword;
        this.searchData();
      });
    }
  }

  // add item to selected items
  affect(index: number) {
    if (!this.params.multiSelection && this.selectedItems) {
      this.desaffect(0);
    }
    this.selectedItems.push(this.SOURCE.data.data.splice(index, 1)[0]);
  }

  // remove item from selected items
  desaffect(index: number) {
    let item = this.selectedItems.splice(index, 1)[0];
    if (item) {
      this.SOURCE.data.data.push(item);
    }
  }

  // items : affected items are array
  private initDefaultSelectedItems() {
    if (this.params.renamePattern && this.defaultSelectedItems?.length) {
      this.selectedItems = this.service.rename_reference(
        this.defaultSelectedItems,
        this.params.renamePattern
      );
    } else {
      this.selectedItems = this.defaultSelectedItems;
    }
  }

  // restore() {
  //   this.params = undefined;
  //   this.emitAffectateur();
  //   this.selectedItems = [];
  //   this.transformdata = null;
  //   this.emitAffectedItemsSubject();
  // }

  done() {
    let result;
    if (this.keyToReturnAsFinalData) {
      result = this.service.get_array_key_values(
        this.selectedItems,
        this.keyToReturnAsFinalData
      );
    } else {
      result = this.selectedItems;
    }

    this.onSave.emit(result);
  }

  // fire when user hits on pagination button
  // it determines what direction to go (forward or Go back)
  pagination(goForward = true) {
    // setting right page
    if (goForward) {
      this.currentPage++;
    } else {
      this.currentPage--;
    }
    //update service
    this.service.currentPage = this.currentPage;

    // only send request to server if all params are correct
    // if the keyword contains at least one word, we fire search
    // if it's empty, we reset data
    // because user can reset the keyword by deleting his content
    // in that case we have to reset data from the first page
    if (this.keyword && this.keyword.length) {
      this.searchData();
    } else {
      this.getData();
    }
  }

  getData() {
    if (this.params?.directUrl) {
      this.requesting = true;
      this.service.init(
        this.params.directUrl + this.service.getPaginationUrl(this.currentPage),
        true
      );
    }
  }

  searchData() {
    if (!/^ *$/.test(this.keyword) && this.keyword.length) {
      this.requesting = true;
      this.service.init(
        this.params.searchUrl +
          '/' +
          this.keyword +
          this.service.getPaginationUrl(this.currentPage),
        true
      );
    } else if (this.keyword == '' && this.keyword != this.lastKeyword) {
      this.service.currentPage = 1;
      this.getData();
    }
    // prevent multi init when user reset search input to retrieve default data
    // VERY IMPORTANT DO NOT REMOVE
    this.lastKeyword = this.keyword;
  }
}

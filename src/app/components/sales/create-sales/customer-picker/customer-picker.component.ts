import { Component, ElementRef, EventEmitter, HostListener, Input, Output, ViewChild } from '@angular/core';
import { UtilService } from 'src/app/services/config/util.service';

/** Choix d'un seul client, avec recherche et clavier. Émet le client choisi ; le parent applique ses prix. */
@Component({
  selector: 'app-customer-picker',
  templateUrl: './customer-picker.component.html',
})
export class CustomerPickerComponent {
  @Input() selected: any;
  @Output() choose = new EventEmitter<any>();

  @ViewChild('search') search: ElementRef<HTMLInputElement>;

  opened = false;
  keyword = '';
  active = 0;

  constructor(public utilService: UtilService, private host: ElementRef) { }

  get matches(): any[] {
    return this.keyword.trim() ? this.utilService.findCustomersByKeyword(this.keyword) : (this.utilService.CUSTOMERS || []);
  }

  open(): void {
    this.opened = true;
    this.keyword = '';
    this.active = 0;
    setTimeout(() => this.search && this.search.nativeElement.focus());
  }

  close(): void {
    this.opened = false;
  }

  pick(customer: any): void {
    this.close();
    this.choose.emit(customer);
  }

  onKeywordChange(value: string): void {
    this.keyword = value;
    this.active = 0;
  }

  onKey(event: KeyboardEvent): void {
    const count = this.matches.length;

    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      this.active = count ? (this.active + (event.key === 'ArrowDown' ? 1 : -1) + count) % count : 0;
      const option = document.getElementById('customer-option-' + this.active);
      if (option) {
        option.scrollIntoView({ block: 'nearest' });
      }
    } else if (event.key === 'Enter') {
      event.preventDefault();
      if (this.matches[this.active]) {
        this.pick(this.matches[this.active]);
      }
    } else if (event.key === 'Escape') {
      this.close();
    }
  }

  @HostListener('document:click', ['$event.target'])
  onDocumentClick(target: HTMLElement): void {
    if (this.opened && !this.host.nativeElement.contains(target)) {
      this.close();
    }
  }
}

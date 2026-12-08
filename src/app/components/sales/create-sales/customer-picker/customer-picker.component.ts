import { Component, ElementRef, EventEmitter, HostListener, Input, Output, ViewChild } from '@angular/core';
import { UtilService } from 'src/app/services/config/util.service';

/**
 * Choix d'un seul client, avec recherche et clavier. Émet le client choisi ; le parent applique ses prix.
 * Un client absent se crée sur place (nom et téléphone) et se trouve aussitôt choisi.
 */
@Component({
  selector: 'app-customer-picker',
  templateUrl: './customer-picker.component.html',
})
export class CustomerPickerComponent {
  @Input() selected: any;
  @Output() choose = new EventEmitter<any>();

  @ViewChild('search') search: ElementRef<HTMLInputElement>;
  @ViewChild('firstField') firstField: ElementRef<HTMLInputElement>;

  opened = false;
  keyword = '';
  active = 0;

  creating = false;
  saving = false;
  tried = false;
  draft = { first_name: '', name: '', phone: '' };

  constructor(public utilService: UtilService, private host: ElementRef) { }

  get matches(): any[] {
    return this.keyword.trim() ? this.utilService.findCustomersByKeyword(this.keyword) : (this.utilService.CUSTOMERS || []);
  }

  get valid(): boolean {
    return !!this.draft.name.trim() && !!this.draft.phone.trim();
  }

  /** Client déjà enregistré avec ce numéro (chiffres seuls comparés) : on le propose plutôt qu'un doublon. */
  get twin(): any {
    const digits = (v: any) => String(v || '').replace(/\D/g, '');
    const phone = digits(this.draft.phone);
    return phone.length >= 6 ? (this.utilService.CUSTOMERS || []).find((c: any) => digits(c.phone) === phone) : null;
  }

  open(): void {
    this.opened = true;
    this.creating = false;
    this.keyword = '';
    this.active = 0;
    setTimeout(() => this.search && this.search.nativeElement.focus());
  }

  close(): void {
    this.opened = false;
    this.creating = false;
  }

  /** Ouvre le formulaire, prérempli avec la recherche : un numéro va dans « Téléphone », un nom dans « Nom ». */
  startCreate(): void {
    const typed = this.keyword.trim();
    const isPhone = /^[+\d][\d\s.-]*$/.test(typed);
    this.draft = { first_name: '', name: isPhone ? '' : typed, phone: isPhone ? typed : '' };
    this.tried = false;
    this.creating = true;
    setTimeout(() => this.firstField && this.firstField.nativeElement.focus());
  }

  cancelCreate(): void {
    this.creating = false;
    setTimeout(() => this.search && this.search.nativeElement.focus());
  }

  save(): void {
    this.tried = true;
    if (!this.valid || this.saving) {
      return;
    }
    this.saving = true;
    const body = { first_name: this.draft.first_name.trim() || null, name: this.draft.name.trim(), phone: this.draft.phone.trim() };
    this.utilService.post('customer', body).subscribe(
      async (res: any) => {
        const id = res?.data?.id;
        await this.utilService.getCustomersAsync();
        this.saving = false;
        const created = (this.utilService.CUSTOMERS || []).find((c: any) => c.id == id);
        if (created) {
          this.utilService.create_notification('success', 'Client ' + created.name + ' créé et choisi.', true, 4000);
          this.pick(created);
        } else {
          this.utilService.notify('error', 'ERROR', true);
        }
      },
      (error) => {
        this.saving = false;
        this.utilService.notifyError(error);
      }
    );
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
    // Un clic qui remplace son propre bouton (« Nouveau client », « Retour ») laisse une cible détachée de la page :
    // ce n'est pas un clic hors du sélecteur.
    if (this.opened && target.isConnected && !this.host.nativeElement.contains(target)) {
      this.close();
    }
  }
}

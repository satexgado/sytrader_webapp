import { Component, ElementRef, HostListener, Input, NgZone, OnDestroy, ViewChild } from '@angular/core';

let nextId = 0;

/**
 * Infobulle « ? » placée à côté d'un intitulé : un clic (ou Entrée) montre l'explication, Échap ou un clic ailleurs la
 * referme. Elle se place à l'écran (position fixe) pour ne jamais être coupée par une fenêtre ou un tableau.
 */
@Component({
  selector: 'app-hint',
  template: `
    <button #button type="button" class="bk-hint" [attr.aria-label]="'Explication : ' + label" [attr.aria-expanded]="open"
      [attr.aria-controls]="id" (click)="toggle()">?</button>
    <span *ngIf="open" class="bk-hint-bubble" role="note" [id]="id" [style.top.px]="top" [style.left.px]="left">{{ text }}</span>
  `,
})
export class HintComponent implements OnDestroy {
  /** Ce qui est expliqué, pour le nom du bouton (« Explication : Colisage »). */
  @Input() label = '';
  @Input() text = '';
  @ViewChild('button', { static: true }) button: ElementRef<HTMLButtonElement>;

  open = false;
  top = 0;
  left = 0;
  readonly id = 'bk-hint-' + (++nextId);

  /** Tout défilement la referme, celui d'une fenêtre ou d'un tableau compris (capture : le défilement ne remonte pas). */
  private readonly onScroll = () => {
    if (this.open) {
      this.zone.run(() => this.open = false);
    }
  }

  /** Échap referme d'abord l'infobulle ouverte, où que soit le curseur, sans fermer la fenêtre qui la contient. */
  private readonly onKey = (event: KeyboardEvent) => {
    if (this.open && event.key === 'Escape') {
      event.stopPropagation();
      this.zone.run(() => this.open = false);
      this.button.nativeElement.focus();
    }
  }

  constructor(private host: ElementRef<HTMLElement>, private zone: NgZone) {
    this.zone.runOutsideAngular(() => {
      document.addEventListener('scroll', this.onScroll, true);
      document.addEventListener('keydown', this.onKey, true);
    });
  }

  ngOnDestroy(): void {
    document.removeEventListener('scroll', this.onScroll, true);
    document.removeEventListener('keydown', this.onKey, true);
  }

  toggle(): void {
    this.open = !this.open;
    if (this.open) {
      this.place();
    }
  }

  private place(): void {
    const rect = this.button.nativeElement.getBoundingClientRect();
    const width = Math.min(300, window.innerWidth - 24);
    this.left = Math.max(12, Math.min(rect.left - 12, window.innerWidth - width - 12));
    // Sous le bouton ; au-dessus s'il est trop près du bas de l'écran.
    this.top = rect.bottom + 8 + 140 > window.innerHeight ? Math.max(12, rect.top - 8 - 140) : rect.bottom + 8;
  }

  @HostListener('document:click', ['$event'])
  outside(event: Event): void {
    if (this.open && !this.host.nativeElement.contains(event.target as Node)) {
      this.open = false;
    }
  }

  @HostListener('window:resize')
  moved(): void {
    this.open = false;
  }
}

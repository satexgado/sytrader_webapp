import { Component, ElementRef, EventEmitter, HostListener, Input, OnChanges, OnDestroy, Output, SimpleChanges, ViewChild } from '@angular/core';

/** Volet qui glisse depuis la droite : fermeture par la croix, un clic à côté ou la touche Échap. */
@Component({
  selector: 'app-side-panel',
  template: `
    <ng-container *ngIf="open">
      <div class="bk-panel-veil" (click)="closed.emit()" aria-hidden="true"></div>
      <aside #panel class="bk-panel" role="dialog" aria-modal="true" [attr.aria-label]="heading">
        <div class="bk-panel-head">
          <h2>{{ heading }}</h2>
          <button #closer type="button" class="bk-panel-close" aria-label="Fermer" (click)="closed.emit()">&times;</button>
        </div>
        <div class="bk-panel-body">
          <ng-content></ng-content>
        </div>
      </aside>
    </ng-container>
  `,
})
export class SidePanelComponent implements OnChanges, OnDestroy {
  @Input() open = false;
  @Input() heading = '';
  @Output() closed = new EventEmitter<void>();

  @ViewChild('panel') panel: ElementRef<HTMLElement>;
  @ViewChild('closer') closer: ElementRef<HTMLButtonElement>;

  /** Élément à qui rendre le clavier à la fermeture. */
  private opener: HTMLElement | null = null;
  private timer: any;

  ngOnChanges(changes: SimpleChanges): void {
    if (!changes.open) {
      return;
    }
    clearTimeout(this.timer);
    if (this.open) {
      this.opener = document.activeElement as HTMLElement;
      this.timer = setTimeout(() => this.closer && this.closer.nativeElement.focus());
    } else if (!changes.open.firstChange && this.opener) {
      const opener = this.opener;
      this.timer = setTimeout(() => opener.isConnected && opener.focus());
    }
  }

  ngOnDestroy(): void {
    clearTimeout(this.timer);
  }

  @HostListener('document:keydown', ['$event'])
  onKey(event: KeyboardEvent): void {
    if (!this.open || !this.panel) {
      return;
    }
    if (event.key === 'Escape' || event.key === 'Esc') {
      this.closed.emit();
    } else if (event.key === 'Tab') {
      this.keepFocusInside(event);
    }
  }

  private keepFocusInside(event: KeyboardEvent): void {
    const panel = this.panel.nativeElement;
    const reachable = Array.from(panel.querySelectorAll<HTMLElement>('button, [href], input, select, textarea, summary'))
      .filter((element) => !element.hasAttribute('disabled') && element.offsetParent !== null);
    if (!reachable.length) {
      return;
    }
    const first = reachable[0];
    const last = reachable[reachable.length - 1];
    const inside = panel.contains(document.activeElement);

    if (event.shiftKey && (document.activeElement === first || !inside)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && (document.activeElement === last || !inside)) {
      event.preventDefault();
      first.focus();
    }
  }
}

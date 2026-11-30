import { AfterViewInit, Directive, ElementRef, Input, NgZone, OnDestroy } from '@angular/core';

/**
 * Tableaux lisibles sur téléphone : recopie l'intitulé de chaque colonne sur les cellules (attribut data-label),
 * et les styles (boutik.css) présentent alors chaque ligne comme une carte. Aucune donnée n'est modifiée.
 */
@Directive({
  selector: 'table[appCardTable]',
})
export class CardTableDirective implements AfterViewInit, OnDestroy {
  /** Colonne qui sert de titre à la carte (0 : la première ; -1 : aucune, toutes gardent leur intitulé). */
  @Input() cardTitle: number | string = 0;
  private observer: MutationObserver;

  constructor(private host: ElementRef<HTMLTableElement>, private zone: NgZone) { }

  ngAfterViewInit(): void {
    const table = this.host.nativeElement;
    table.classList.add('bk-cards');
    this.label();
    // Hors d'Angular : sinon chaque changement du tableau relance un rafraîchissement, qui peut reconstruire les
    // lignes (tableau alimenté par une méthode du gabarit) et boucler sans fin.
    this.zone.runOutsideAngular(() => {
      this.observer = new MutationObserver(() => this.label());
      this.observer.observe(table, { childList: true, subtree: true });
    });
  }

  ngOnDestroy(): void {
    if (this.observer) {
      this.observer.disconnect();
    }
  }

  private label(): void {
    const table = this.host.nativeElement;
    const titles = Array.from(table.querySelectorAll('thead tr:last-child th'))
      .map((cell) => (cell.textContent || '').replace(/\s+/g, ' ').trim());

    table.querySelectorAll('tbody tr').forEach((row) => {
      Array.from(row.children).forEach((cell, index) => {
        const title = titles[index] || '';
        if (cell.getAttribute('data-label') !== title) {
          cell.setAttribute('data-label', title);
        }
        cell.classList.toggle('bk-title', index === Number(this.cardTitle));
      });
    });
  }
}

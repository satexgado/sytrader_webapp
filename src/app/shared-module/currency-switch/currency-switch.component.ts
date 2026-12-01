import { Component, DoCheck } from '@angular/core';
import { UtilService } from 'src/app/services/config/util.service';

/**
 * Devise affichée dans les listes de prix (une à la fois). Simple choix d'affichage, mémorisé sur l'appareil :
 * par défaut celle de la boutique.
 */
@Component({
  selector: 'app-currency-switch',
  template: `
    <div class="bk-switch" role="group" aria-label="Devise des prix affichés">
      <span>Prix en</span>
      <button type="button" *ngFor="let code of codes" [class.is-active]="code === current"
        [attr.aria-pressed]="code === current" (click)="choose(code)">{{ code }}</button>
    </div>
  `,
})
export class CurrencySwitchComponent implements DoCheck {
  readonly codes = ['XOF', 'GMD'];
  private chosen: string = this.read();

  constructor(private utilService: UtilService) { }

  get current(): string {
    if (this.chosen) {
      return this.chosen;
    }
    const shop = this.utilService.DEFAULT_CURRENCY?.currency?.symbol;

    return this.codes.indexOf(shop) > -1 ? shop : 'XOF';
  }

  ngDoCheck(): void {
    document.body.setAttribute('data-price-currency', this.current);
  }

  choose(code: string): void {
    this.chosen = code;
    try {
      localStorage.setItem('price-currency', code);
    } catch (error) {
      // Stockage indisponible : le choix vaut pour cette visite.
    }
  }

  private read(): string {
    try {
      const stored = localStorage.getItem('price-currency');

      return stored === 'XOF' || stored === 'GMD' ? stored : '';
    } catch (error) {
      return '';
    }
  }
}

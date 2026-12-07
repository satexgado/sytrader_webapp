import { Component, ElementRef, EventEmitter, HostBinding, Input, Output, ViewChild } from '@angular/core';
import { UtilService } from 'src/app/services/config/util.service';

/** Recherche et tuiles d'articles de l'écran « Nouvelle vente ». Affichage seulement : l'ajout au panier reste au parent. */
@Component({
  selector: 'app-sale-products',
  templateUrl: './sale-products.component.html',
})
export class SaleProductsComponent {
  /** Client choisi : sans lui, aucun prix n'est affiché. */
  @Input() customer: any;
  @Input() cart: any[] = [];
  /** Prix que prendra la ligne à l'ajout (calculé par le parent avec la logique de vente). */
  @Input() priceOf: (product: any) => number | null;
  @Output() product = new EventEmitter<any>();

  @ViewChild('search', { static: true }) search: ElementRef<HTMLInputElement>;

  readonly limit = 40;
  keyword = '';

  /** Une recherche est en cours : sur grand écran, les résultats s'ouvrent sous le champ. */
  @HostBinding('class.has-keyword') get searching(): boolean {
    return this.keyword.trim().length > 0;
  }
  /** Tuile désignée au clavier. */
  active = 0;

  private cache: { keyword: string, source: any[], matches: any[] };

  constructor(public utilService: UtilService) { }

  /** Même classement par pertinence que la recherche d'article utilisée ailleurs dans l'application. */
  get matches(): any[] {
    const source = this.utilService.PRODUCTS || [];

    if (this.cache && this.cache.keyword === this.keyword && this.cache.source === source) {
      return this.cache.matches;
    }

    let matches: any[];
    const words = this.keyword.trim().length ? this.keyword.trim().replace(/\s+/g, ',').toUpperCase().split(',') : [];

    if (words.length) {
      matches = source
        .map((product: any) => ({ product, pertinence: Math.max(this.utilService.searchWordsInsideAstring(product.name, words), this.codeMatch(product, words)) }))
        .filter((entry) => entry.pertinence > 0)
        .sort((a, b) => b.pertinence - a.pertinence)
        .map((entry) => entry.product);
    } else {
      matches = source.slice().sort((a: any, b: any) => a.name.localeCompare(b.name));
    }

    this.cache = { keyword: this.keyword, source, matches };

    return matches;
  }

  /** Le code (référence) d'un article compte comme son nom pour la recherche. */
  private codeMatch(product: any, words: string[]): number {
    const code = (product.reference || '').toString().toUpperCase();

    return code && words.every((word) => code.indexOf(word) > -1) ? 1 : 0;
  }

  get visible(): any[] {
    return this.matches.slice(0, this.limit);
  }

  inCart(product: any): number {
    return (this.cart || []).filter((line) => line.id === product.id).length;
  }

  onKeywordChange(value: string): void {
    this.keyword = value;
    this.active = 0;
  }

  onKey(event: KeyboardEvent): void {
    const count = this.visible.length;

    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      this.active = count ? (this.active + (event.key === 'ArrowDown' ? 1 : -1) + count) % count : 0;
      const tile = document.getElementById('sale-tile-' + this.active);
      if (tile) {
        tile.scrollIntoView({ block: 'nearest' });
      }
    } else if (event.key === 'Enter') {
      event.preventDefault();
      if (this.keyword.trim() && this.visible[this.active]) {
        this.choose(this.visible[this.active]);
      }
    } else if (event.key === 'Escape') {
      this.onKeywordChange('');
    }
  }

  choose(product: any): void {
    this.product.emit(product);
    if (this.customer) {
      this.onKeywordChange('');
    }
  }
}

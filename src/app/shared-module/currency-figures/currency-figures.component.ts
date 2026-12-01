import { Component, Input } from '@angular/core';
import { UtilService } from 'src/app/services/config/util.service';

/**
 * Un montant par devise, côte à côte : ils ne s'additionnent pas et ne se comparent pas.
 * La devise de la boutique vient en premier, en grand.
 */
@Component({
  selector: 'app-currency-figures',
  template: `
    <dl class="bk-figures" [ngClass]="tone">
      <div [class.is-main]="main === 'XOF'">
        <dt>XOF</dt>
        <dd>{{ xof | money }}</dd>
      </div>
      <div [class.is-main]="main === 'GMD'">
        <dt>GMD</dt>
        <dd>{{ gmd | money }}</dd>
      </div>
    </dl>
  `,
})
export class CurrencyFiguresComponent {
  @Input() xof: number;
  @Input() gmd: number;
  /** is-good, is-bad ou rien. */
  @Input() tone = '';

  constructor(private utilService: UtilService) { }

  get main(): string {
    return this.utilService.DEFAULT_CURRENCY?.currency?.symbol === 'GMD' ? 'GMD' : 'XOF';
  }
}

import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { ORDER_STATUSES } from './order-status';

/** Badge de l'état d'une commande : <app-order-status [status]="order.status_id"></app-order-status>. */
@Component({
  selector: 'app-order-status',
  template: `<span class="bk-badge" [ngClass]="'is-' + (state?.tone || 'mute')">{{ state?.text || '—' }}</span>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrderStatusComponent {
  @Input() status: number | string;

  get state() {
    return ORDER_STATUSES[Number(this.status)];
  }
}

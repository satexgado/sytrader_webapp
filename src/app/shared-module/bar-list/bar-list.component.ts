import { Component, Input, OnChanges } from '@angular/core';

export interface BarItem {
  label: string;
  value: number;
}

interface BarRow {
  label: string;
  text: string;
  width: number;
}

/** Barres horizontales classées, de la plus grande à la plus petite, avec le nom et la valeur de chacune. */
@Component({
  selector: 'app-bar-list',
  template: `
    <p *ngIf="!rows.length" class="bk-bars-empty">{{ empty }}</p>
    <ol *ngIf="rows.length" class="bk-bars">
      <li *ngFor="let row of rows">
        <span class="bk-bars-label">{{ row.label }}</span>
        <span class="bk-bars-value">{{ row.text }}</span>
        <span class="bk-bars-track" aria-hidden="true"><span [style.width.%]="row.width"></span></span>
      </li>
    </ol>
  `,
})
export class BarListComponent implements OnChanges {
  @Input() items: BarItem[] = [];
  @Input() unit = '';
  /** Affiche aussi la part de chaque ligne dans le total. */
  @Input() share = false;
  @Input() empty = 'Aucune donnée disponible';
  rows: BarRow[] = [];

  ngOnChanges(): void {
    const items = (this.items || []).map((item) => ({ label: item.label, value: Number(item.value) || 0 }))
      .sort((a, b) => b.value - a.value);
    const largest = items.length ? items[0].value : 0;
    const total = items.reduce((sum, item) => sum + item.value, 0);

    this.rows = items.map((item) => {
      let text = item.value.toLocaleString('fr-FR', { maximumFractionDigits: 1 }) + (this.unit ? ' ' + this.unit : '');
      if (this.share && total > 0) {
        const part = Math.round(item.value * 100 / total);
        text += ' · ' + (part < 1 && item.value > 0 ? '< 1' : part) + ' %';
      }

      return { label: item.label, text, width: largest > 0 ? Math.max(0, item.value * 100 / largest) : 0 };
    });
  }
}

import { AfterViewInit, Component, ElementRef, Input, NgZone, OnChanges, OnDestroy, ViewChild } from '@angular/core';
import { CHART_KINDS, ChartKind, ChartResult } from '../statistics.models';
import { buildTable, ChartTable, download, fileName, formatNumber, toCsv, unitName } from './chart-data';

declare var Chart: any;

/** Une case de chiffres, avec une ligne par série quand le graphique en compare plusieurs. */
interface Tile {
  title: string;
  values: { label: string, color: string, text: string }[];
}

/** Résultat d'un rapport : totaux, légende, graphique et exports. Ne fait aucun appel au serveur. */
@Component({
  selector: 'app-chart-card',
  templateUrl: './chart-card.component.html',
})
export class ChartCardComponent implements OnChanges, AfterViewInit, OnDestroy {
  @Input() result: ChartResult;
  @Input() heading = '';
  @Input() dimensionLabel = '';
  @Input() chartType: ChartKind = 'bar';
  /** Un tri par valeur a été demandé. */
  @Input() sorted = false;
  /** Seules les premières valeurs sont montrées : le total ne porte que sur elles. */
  @Input() limited = false;

  @ViewChild('canvas') canvas: ElementRef<HTMLCanvasElement>;

  readonly kinds = CHART_KINDS;
  /** Choix d'affichage fait sur la page ; sans choix, chaque série garde son propre type. */
  chosenType: ChartKind | null = null;
  table: ChartTable = { labels: [], columns: [] };
  tiles: Tile[] = [];
  categories = 0;
  /** Hauteur du graphique en barres couchées ; null : hauteur habituelle. */
  height: number | null = null;

  private chart: any;
  private viewReady = false;
  private timer: any;

  constructor(private zone: NgZone) { }

  get subtitle(): string {
    const count = this.result.series.length;
    const parts = [count + (count > 1 ? ' séries' : ' série'), this.result.series.map((series) => series.label).join(', ')];
    const unit = unitName(this.result);
    if (unit) {
      parts.push((this.result.currency ? 'montants en ' : 'en ') + unit);
    }

    return parts.join(' · ');
  }

  get unit(): string {
    const unit = unitName(this.result);

    return unit ? ' ' + unit : '';
  }

  ngOnChanges(): void {
    this.chosenType = null;
    this.table = buildTable(this.result, this.sorted);

    // Chaque série ne compte que ses propres valeurs : la moyenne porte sur les périodes qu'elle couvre.
    const figures = this.result.series.map((series, index) => {
      const values = this.table.columns[index].filter((value) => value !== null);
      const total = values.reduce((sum, value) => sum + value, 0);

      return {
        total,
        max: values.reduce((max, value) => Math.max(max, value), 0),
        average: values.length ? total / values.length : 0,
      };
    });
    const tile = (title: string, key: 'total' | 'max' | 'average', digits: number): Tile => ({
      title,
      values: this.result.series.map((series, index) =>
        ({ label: series.label, color: series.color, text: formatNumber(figures[index][key], digits) })),
    });
    this.tiles = [
      tile(this.limited ? 'Total affiché' : 'Total', 'total', 2),
      tile('Valeur max', 'max', 2),
      tile('Moyenne / catégorie', 'average', this.result.unit === 'money' ? 0 : 1),
    ];
    this.categories = this.table.labels.length;

    this.schedule();
  }

  ngAfterViewInit(): void {
    this.viewReady = true;
    this.schedule();
  }

  ngOnDestroy(): void {
    clearTimeout(this.timer);
    this.destroyChart();
  }

  show(type: ChartKind): void {
    this.chosenType = type;
    this.schedule();
  }

  print(): void {
    window.print();
  }

  saveCsv(): void {
    const csv = toCsv(this.result, this.table, this.dimensionLabel);
    download(new Blob([csv], { type: 'text/csv;charset=utf-8' }), fileName(this.heading, 'csv'));
  }

  /** Image sur fond blanc, avec le titre et la légende (le graphique seul ne dit pas ce qu'il montre). */
  saveImage(): void {
    const source = this.canvas.nativeElement;
    const scale = source.width / (source.clientWidth || source.width);
    const image = document.createElement('canvas');
    const margin = 16 * scale;
    const legend = this.result.series.length > 1 ? this.result.series : [];
    const head = (56 + legend.length * 20) * scale;
    image.width = source.width + margin * 2;
    image.height = source.height + head + margin * 2;

    const context = image.getContext('2d');
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, image.width, image.height);
    context.textBaseline = 'top';
    context.fillStyle = '#101828';
    context.font = 'bold ' + 16 * scale + 'px sans-serif';
    context.fillText(this.heading, margin, margin, source.width);
    context.font = 13 * scale + 'px sans-serif';
    context.fillStyle = '#475467';
    context.fillText(this.subtitle, margin, margin + 26 * scale, source.width);
    legend.forEach((series, index) => {
      const top = margin + (50 + index * 20) * scale;
      context.fillStyle = series.color;
      context.fillRect(margin, top, 12 * scale, 12 * scale);
      context.fillStyle = '#344054';
      context.fillText(series.label, margin + 20 * scale, top, source.width - 20 * scale);
    });
    context.drawImage(source, margin, margin + head);

    image.toBlob((blob) => blob && download(blob, fileName(this.heading, 'png')), 'image/png');
  }

  /** Le dessin attend que la page ait donné sa taille au cadre. */
  private schedule(): void {
    if (!this.viewReady) {
      return;
    }
    clearTimeout(this.timer);
    this.height = this.horizontalHeight();
    this.timer = setTimeout(() => this.zone.runOutsideAngular(() => this.draw()));
  }

  /** Des noms (articles, clients) se lisent en barres couchées dès qu'ils sont nombreux ou que l'écran est étroit. */
  private horizontalHeight(): number | null {
    const time = ['day', 'month', 'year'].indexOf(this.result.dimension) > -1;
    const bars = this.result.series.every((series) => (this.chosenType || series.type) === 'bar');
    const count = this.table.labels.length;
    if (time || !bars || (count <= 8 && window.innerWidth >= 576)) {
      return null;
    }

    return Math.max(260, count * (14 + this.result.series.length * 18) + 40);
  }

  private destroyChart(): void {
    if (this.chart) {
      this.chart.destroy();
      this.chart = null;
    }
  }

  private draw(): void {
    this.destroyChart();
    if (!this.canvas || typeof Chart === 'undefined') {
      return;
    }

    const horizontal = this.height !== null;
    const unit = this.unit;
    const valueAxis = {
      beginAtZero: true,
      grid: { color: '#eaecf0' },
      border: { display: false },
      ticks: { color: '#475467', callback: (value: number) => new Intl.NumberFormat('fr-FR', { notation: 'compact' } as any).format(value) },
    };
    const nameAxis = {
      grid: { display: false },
      ticks: {
        color: '#475467',
        callback: function (value: any) {
          const label: string = this.getLabelForValue(value);
          const longest = horizontal && window.innerWidth >= 576 ? 36 : 18;

          return label.length > longest ? label.slice(0, longest - 1) + '…' : label;
        },
      },
    };

    this.chart = new Chart(this.canvas.nativeElement, {
      type: 'bar',
      data: {
        labels: this.table.labels,
        datasets: this.result.series.map((series, index) => {
          const kind = this.chosenType || series.type;

          return {
            label: series.label,
            type: kind === 'bar' ? 'bar' : 'line',
            data: this.table.columns[index],
            backgroundColor: series.color,
            borderColor: series.color,
            borderWidth: kind === 'line' ? 2 : 0,
            showLine: kind === 'line',
            pointRadius: kind === 'scatter' ? 5 : 3,
            borderRadius: 4,
            maxBarThickness: 28,
          };
        }),
      },
      options: {
        indexAxis: horizontal ? 'y' : 'x',
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false, axis: horizontal ? 'y' : 'x' },
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (context: any) => {
                const value = horizontal ? context.parsed.x : context.parsed.y;

                return context.dataset.label + ' : ' + formatNumber(value) + unit;
              },
            },
          },
        },
        scales: horizontal ? { x: valueAxis, y: nameAxis } : { x: nameAxis, y: valueAxis },
      },
    });
  }
}

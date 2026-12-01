import { AfterViewInit, Component, ElementRef, Input, NgZone, OnChanges, OnDestroy, ViewChild } from '@angular/core';

declare var Chart: any;

export interface PlanLine {
  label: string;
  color: string;
  values: number[];
}

/**
 * Courbes de trésorerie (une par scénario) dessinées avec Chart.js. Les chiffres exacts sont dans le tableau de la
 * page : le graphique n'est qu'un coup d'œil.
 */
@Component({
  selector: 'app-plan-chart',
  template: `<div class="bk-plan-chart"><canvas #canvas role="img" [attr.aria-label]="description"></canvas></div>`,
})
export class PlanChartComponent implements OnChanges, AfterViewInit, OnDestroy {
  @Input() labels: string[] = [];
  @Input() lines: PlanLine[] = [];
  /** Trésorerie minimale à garder : tracée en pointillé. */
  @Input() minimum: number | null = null;
  @Input() description = '';

  @ViewChild('canvas') canvas: ElementRef<HTMLCanvasElement>;

  private chart: any;
  private ready = false;
  private timer: any;

  constructor(private zone: NgZone) { }

  ngOnChanges(): void {
    this.schedule();
  }

  ngAfterViewInit(): void {
    this.ready = true;
    this.schedule();
  }

  ngOnDestroy(): void {
    clearTimeout(this.timer);
    this.destroy();
  }

  private schedule(): void {
    clearTimeout(this.timer);
    this.zone.runOutsideAngular(() => this.timer = setTimeout(() => this.draw(), 0));
  }

  private destroy(): void {
    if (this.chart) {
      this.chart.destroy();
      this.chart = null;
    }
  }

  private draw(): void {
    if (!this.ready || typeof Chart === 'undefined') {
      return;
    }
    this.destroy();

    const datasets = this.lines.map((line) => ({
      label: line.label,
      data: line.values,
      borderColor: line.color,
      backgroundColor: line.color,
      borderWidth: 2,
      pointRadius: 4,
      pointHoverRadius: 6,
      tension: 0,
    }));

    if (this.minimum !== null) {
      datasets.push({
        label: 'Trésorerie minimale',
        data: this.labels.map(() => this.minimum),
        borderColor: '#667085',
        backgroundColor: '#667085',
        borderWidth: 1.5,
        pointRadius: 0,
        pointHoverRadius: 0,
        tension: 0,
        borderDash: [6, 4],
      } as any);
    }

    this.chart = new Chart(this.canvas.nativeElement.getContext('2d'), {
      type: 'line',
      data: { labels: this.labels, datasets },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { position: 'bottom', labels: { usePointStyle: true, boxWidth: 8 } },
          tooltip: {
            callbacks: {
              label: (item: any) => item.dataset.label + ' : ' + Math.round(item.parsed.y).toLocaleString('fr-FR'),
            },
          },
        },
        scales: {
          x: { grid: { display: false } },
          y: { ticks: { callback: (value: number) => value.toLocaleString('fr-FR') } },
        },
      },
    });
  }
}

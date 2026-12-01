import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { CHART_KINDS, ChartKind, ReportingCatalog, ReportingMetric, SavedReport } from '../statistics.models';
import {
  copySeries, dayProblem, Draft, DraftFilter, draftProblem, DraftSeries, filterProblem, newFilter, newSeries,
  SERIES_COLORS, toDefinition, toDraft,
} from './chart-settings.draft';

/** « Paramètres du graphique » : métrique, dimension, type et séries avec leurs filtres. Aucun appel au serveur. */
@Component({
  selector: 'app-chart-settings',
  templateUrl: './chart-settings.component.html',
})
export class ChartSettingsComponent implements OnChanges {
  @Input() catalog: ReportingCatalog;
  /** Rapport dont on part ; la saisie reprend à zéro quand il change. */
  @Input() source: SavedReport | null = null;
  @Output() submitted = new EventEmitter<SavedReport>();

  readonly kinds = CHART_KINDS;
  readonly filterProblem = filterProblem;
  draft: Draft = this.blank();

  ngOnChanges(changes: SimpleChanges): void {
    if (changes.source) {
      this.draft = this.source ? toDraft(this.source) : this.blank();
    }
  }

  get metric(): ReportingMetric | undefined {
    return this.catalog.metrics.find((metric) => metric.key === this.draft.metric);
  }

  get problem(): string | null {
    return draftProblem(this.draft);
  }

  setMetric(key: string): void {
    this.draft.metric = key;
    const metric = this.metric;
    if (metric.dimensions.indexOf(this.draft.dimension) < 0) {
      this.draft.dimension = '';
    }
    // Les filtres d'une autre famille de données ne s'appliquent plus.
    this.draft.series.forEach((series) => series.filters = series.filters.filter((filter) => metric.filters.indexOf(filter.type) > -1));
  }

  setDimension(key: string): void {
    this.draft.dimension = key;
    if (key === 'day') {
      this.draft.series.forEach((series) => this.ensurePeriod(series));
    }
  }

  /** Le type choisi en haut vaut pour toutes les séries ; chacune peut ensuite s'en écarter. */
  setType(type: ChartKind): void {
    this.draft.chartType = type;
    this.draft.series.forEach((series) => series.chartType = type);
  }

  addSeries(): void {
    const used = this.draft.series.map((series) => series.couleur);
    const free = SERIES_COLORS.find((color) => used.indexOf(color.value) < 0) || SERIES_COLORS[0];
    const series = newSeries(free.value, this.draft.chartType);
    if (this.draft.dimension === 'day') {
      this.ensurePeriod(series);
    }
    this.draft.series.push(series);
  }

  duplicate(series: DraftSeries): void {
    const copy = copySeries(series);
    const used = this.draft.series.map((item) => item.couleur);
    const free = SERIES_COLORS.find((color) => used.indexOf(color.value) < 0);
    copy.couleur = free ? free.value : copy.couleur;
    this.draft.series.push(copy);
  }

  remove(index: number): void {
    this.draft.series.splice(index, 1);
  }

  colors(series: DraftSeries): { value: string, name: string }[] {
    return SERIES_COLORS.some((color) => color.value === series.couleur)
      ? SERIES_COLORS
      : SERIES_COLORS.concat({ value: series.couleur, name: 'Couleur actuelle' });
  }

  setLimit(series: DraftSeries, text: string): void {
    series.limit = text.trim() === '' ? null : Number(text);
  }

  /** Filtres de la mesure que la série n'utilise pas encore (et celui de la ligne en cours). */
  filterChoices(series: DraftSeries, current?: DraftFilter): { key: string, label: string }[] {
    const allowed = (this.metric && this.metric.filters) || [];

    return this.catalog.filters.filter((filter) => allowed.indexOf(filter.key) > -1
      && ((current && current.type === filter.key) || !series.filters.some((item) => item.type === filter.key)));
  }

  addFilter(series: DraftSeries): void {
    const free = this.filterChoices(series)[0];
    if (free) {
      series.filters.push(newFilter(free.key));
    }
  }

  setFilterType(series: DraftSeries, index: number, type: string): void {
    series.filters[index] = newFilter(type);
  }

  removeFilter(series: DraftSeries, index: number): void {
    series.filters.splice(index, 1);
  }

  kindOf(type: string): string {
    const filter = this.catalog.filters.find((item) => item.key === type);

    return filter ? filter.kind : '';
  }

  labelOf(type: string): string {
    const filter = this.catalog.filters.find((item) => item.key === type);

    return filter ? filter.label : type;
  }

  options(type: string): { value: string, label: string }[] {
    const filter = this.catalog.filters.find((item) => item.key === type);

    return filter ? filter.options : [];
  }

  /** Les longues listes (clients) se réduisent par une recherche ; les cases cochées restent visibles. */
  matching(filter: DraftFilter): { value: string, label: string }[] {
    const search = filter.search.trim().toLowerCase();
    const options = this.options(filter.type);

    return search
      ? options.filter((option) => filter.chosen.indexOf(option.value) > -1 || option.label.toLowerCase().indexOf(search) > -1)
      : options;
  }

  toggle(filter: DraftFilter, value: string): void {
    const index = filter.chosen.indexOf(value);
    if (index < 0) {
      filter.chosen.push(value);
    } else {
      filter.chosen.splice(index, 1);
    }
  }

  dayWarning(series: DraftSeries): string | null {
    return this.draft.dimension === 'day' ? dayProblem(series) : null;
  }

  /** Résumé d'une série repliée. */
  summary(series: DraftSeries): string {
    const filters = series.filters.map((filter) => {
      const labels = this.options(filter.type);
      let text = filter.years;
      if (filter.type === 'period') {
        text = filter.period === 'custom' ? filter.from + ' → ' + filter.to : this.labelIn(labels, filter.period);
      } else if (filter.type !== 'year') {
        text = filter.chosen.map((value) => this.labelIn(labels, value)).join(', ');
      }

      return this.labelOf(filter.type) + ' : ' + (text || '—');
    });
    const kind = this.kinds.find((item) => item.value === series.chartType);

    return (filters.length ? filters.join(' · ') : 'Aucun filtre') + ' · ' + kind.label;
  }

  /** Changer la sorte d'un filtre ne reconstruit pas sa ligne : le clavier reste sur la liste. */
  trackByIndex(index: number): number {
    return index;
  }

  submit(): void {
    if (this.problem) {
      return;
    }
    const metric = this.metric.label;
    const dimension = this.catalog.dimensions[this.draft.dimension];

    this.submitted.emit({
      ...toDefinition(this.draft),
      id: null,
      name: metric + ' par ' + dimension.charAt(0).toLowerCase() + dimension.slice(1),
      description: null,
      category: null,
      isDefault: false,
      chartType: this.draft.chartType,
    });
  }

  private ensurePeriod(series: DraftSeries): void {
    if (!series.filters.some((filter) => filter.type === 'period')) {
      series.filters.push(newFilter('period'));
    }
  }

  private labelIn(options: { value: string, label: string }[], value: string): string {
    const option = options.find((item) => item.value === value);

    return option ? option.label : value;
  }

  private blank(): Draft {
    return { metric: '', dimension: '', chartType: 'bar', series: [newSeries(SERIES_COLORS[0].value, 'bar')] };
  }
}

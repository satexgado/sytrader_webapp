import { ChartKind, ReportDataset, ReportDefinition } from '../statistics.models';

/** Couleurs des séries, dans cet ordre : distinctes aussi pour les daltoniens et lisibles sur fond blanc. */
export const SERIES_COLORS: { value: string, name: string }[] = [
  { value: '#1d4ed8', name: 'Bleu' },
  { value: '#d97706', name: 'Orange' },
  { value: '#0d9488', name: 'Turquoise' },
  { value: '#e11d48', name: 'Rose' },
  { value: '#9333ea', name: 'Violet' },
  { value: '#4d7c0f', name: 'Vert' },
];

/** Un filtre en cours de saisie : chaque sorte de filtre utilise ses propres champs. */
export interface DraftFilter {
  type: string;
  period: string;
  from: string;
  to: string;
  years: string;
  chosen: string[];
  search: string;
}

export interface DraftSeries {
  libelle: string;
  couleur: string;
  chartType: ChartKind;
  sort: '' | 'asc' | 'desc';
  limit: number | null;
  filters: DraftFilter[];
  open: boolean;
}

export interface Draft {
  metric: string;
  dimension: string;
  chartType: ChartKind;
  series: DraftSeries[];
}

export function newFilter(type: string): DraftFilter {
  return { type, period: 'last_30_days', from: '', to: '', years: '', chosen: [], search: '' };
}

export function newSeries(couleur: string, chartType: ChartKind): DraftSeries {
  return { libelle: '', couleur, chartType, sort: '', limit: null, filters: [], open: true };
}

export function copySeries(series: DraftSeries): DraftSeries {
  return {
    ...series,
    libelle: series.libelle ? (series.libelle + ' (copie)').slice(0, 100) : '',
    filters: series.filters.map((filter) => ({ ...filter, chosen: filter.chosen.slice() })),
    open: true,
  };
}

export function toDraft(definition: ReportDefinition & { chartType: ChartKind }): Draft {
  return {
    metric: definition.metric,
    dimension: definition.dimension,
    chartType: definition.chartType,
    series: definition.datasets.map((dataset) => ({
      libelle: dataset.libelle || '',
      couleur: dataset.couleur,
      chartType: dataset.chartType,
      sort: dataset.sort || '',
      limit: dataset.limit,
      filters: (dataset.filters || []).map((filter) => {
        const draft = newFilter(filter.type);
        const values = filter.value.map((value) => String(value));
        if (filter.type === 'period') {
          draft.period = values[0];
          draft.from = values[1] || '';
          draft.to = values[2] || '';
        } else if (filter.type === 'year') {
          draft.years = values.join(', ');
        } else {
          draft.chosen = values;
        }

        return draft;
      }),
      open: false,
    })),
  };
}

/** « 2024, 2026 » ou « 2022~2025 » (le tiret convient aussi) en liste d'années ; null si la saisie est incorrecte. */
export function parseYears(text: string): string[] | null {
  const years: number[] = [];
  const parts = text.split(',').map((part) => part.trim()).filter((part) => !!part);
  for (const part of parts) {
    const match = /^(\d{4})(?:\s*[~-]\s*(\d{4}))?$/.exec(part);
    if (!match) {
      return null;
    }
    const first = Number(match[1]);
    const last = Number(match[2] || match[1]);
    const start = Math.min(first, last);
    const end = Math.max(first, last);
    if (start < 1900 || end > 2200 || end - start > 100) {
      return null;
    }
    for (let year = start; year <= end; year++) {
      if (years.indexOf(year) < 0) {
        years.push(year);
      }
    }
  }

  return years.length && years.length <= 200 ? years.sort((a, b) => a - b).map(String) : null;
}

function filterValues(filter: DraftFilter): string[] | null {
  if (filter.type === 'period') {
    if (filter.period !== 'custom') {
      return [filter.period];
    }

    return filter.from && filter.to && filter.from <= filter.to ? ['custom', filter.from, filter.to] : null;
  }
  if (filter.type === 'year') {
    return parseYears(filter.years);
  }

  return filter.chosen.length ? filter.chosen : null;
}

/** Ce qui empêche de valider un filtre, ou null. */
export function filterProblem(filter: DraftFilter): string | null {
  if (filterValues(filter)) {
    return null;
  }
  if (filter.type === 'period') {
    return filter.from && filter.to ? 'La date de début doit précéder la date de fin.' : 'Indiquez les deux dates.';
  }

  return filter.type === 'year' ? 'Saisissez des années, par exemple 2025, 2026 ou 2023~2026.' : 'Cochez au moins une valeur.';
}

/** Un regroupement par jour demande, pour chaque série, une période d'un an au plus. */
export function dayProblem(series: DraftSeries): string | null {
  const period = series.filters.find((filter) => filter.type === 'period');
  if (!period) {
    return 'Le regroupement par jour demande le filtre « Période ».';
  }
  if (period.period === 'custom' && period.from && period.to) {
    const days = (Date.parse(period.to) - Date.parse(period.from)) / 86400000;
    if (days >= 366) {
      return 'Le regroupement par jour est limité à un an.';
    }
  }

  return null;
}

export function draftProblem(draft: Draft): string | null {
  if (!draft.metric || !draft.dimension) {
    return 'Choisissez une métrique et une dimension.';
  }
  for (const series of draft.series) {
    if (draft.dimension === 'day' && dayProblem(series)) {
      return dayProblem(series);
    }
    if (series.filters.some((filter) => !!filterProblem(filter))) {
      return 'Complétez les filtres des séries.';
    }
    if (series.limit !== null && !(Number.isInteger(series.limit) && series.limit >= 1 && series.limit <= 100)) {
      return 'La limite est un nombre de 1 à 100.';
    }
  }

  return null;
}

/** Définition envoyée au serveur ; à n'appeler que sans problème signalé. */
export function toDefinition(draft: Draft): ReportDefinition {
  return {
    metric: draft.metric,
    dimension: draft.dimension,
    datasets: draft.series.map((series): ReportDataset => ({
      libelle: series.libelle.trim(),
      couleur: series.couleur,
      chartType: series.chartType,
      filters: series.filters.map((filter) => ({ type: filter.type, value: filterValues(filter) })),
      sort: series.sort || null,
      limit: series.limit,
    })),
  };
}

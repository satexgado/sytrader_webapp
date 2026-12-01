/** Formes échangées avec l'API « reporting ». */

export type ChartKind = 'bar' | 'line' | 'scatter';

export const CHART_KINDS: { value: ChartKind, label: string }[] = [
  { value: 'bar', label: 'Barres' },
  { value: 'line', label: 'Ligne' },
  { value: 'scatter', label: 'Nuage' },
];

export interface ReportDataset {
  libelle: string;
  couleur: string;
  chartType: ChartKind;
  filters: { type: string, value: any[] }[];
  sort: 'asc' | 'desc' | null;
  limit: number | null;
}

/** Ce qu'il faut pour calculer un graphique. */
export interface ReportDefinition {
  metric: string;
  dimension: string;
  datasets: ReportDataset[];
}

export interface SavedReport extends ReportDefinition {
  /** null : graphique composé à l'écran, pas encore enregistré. */
  id: number | null;
  name: string;
  description: string | null;
  category: string | null;
  isDefault: boolean;
  chartType: ChartKind;
}

export interface SavedReports {
  default: SavedReport[];
  mine: SavedReport[];
}

/** Montant, nombre de commandes, pièces ou cartons en stock. */
export type Unit = 'money' | 'count' | 'quantity' | 'cartons';

export interface ReportingMetric {
  key: string;
  label: string;
  unit: Unit;
  hasCurrency: boolean;
  dimensions: string[];
  filters: string[];
}

export interface ReportingCatalog {
  metrics: ReportingMetric[];
  dimensions: { [key: string]: string };
  filters: { key: string, label: string, kind: string, options: { value: string, label: string }[] }[];
  categories: { [key: string]: string };
  currencies: { id: number, code: string }[];
  maxSeries: number;
}

export interface ChartPoint {
  key: string;
  label: string;
  value: number;
}

export interface ChartSeries {
  label: string;
  color: string;
  type: ChartKind;
  points: ChartPoint[];
}

export interface ChartResult {
  metric: string;
  dimension: string;
  unit: Unit;
  currency: string | null;
  series: ChartSeries[];
}

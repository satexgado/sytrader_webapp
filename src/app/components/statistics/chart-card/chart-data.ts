import { ChartResult } from '../statistics.models';

/** Catégories communes à toutes les séries, et la valeur de chaque série pour chacune (null : pas de donnée). */
export interface ChartTable {
  labels: string[];
  columns: (number | null)[][];
}

const TIME = ['day', 'month', 'year'];

/**
 * Réunit les catégories des séries. Les regroupements dans le temps restent dans l'ordre du calendrier, sauf si un
 * tri par valeur a été demandé ; les autres gardent l'ordre reçu.
 */
export function buildTable(result: ChartResult, sorted: boolean): ChartTable {
  const names = new Map<string, string>();
  result.series.forEach((series) => series.points.forEach((point) => names.set(point.key, point.label)));

  const keys = Array.from(names.keys());
  if (TIME.indexOf(result.dimension) > -1 && !sorted) {
    keys.sort((a, b) => a.localeCompare(b, 'fr', { numeric: true }));
  }

  return {
    labels: keys.map((key) => names.get(key)),
    columns: result.series.map((series) => {
      const values = new Map<string, number>(series.points.map((point) => [point.key, point.value] as [string, number]));

      return keys.map((key) => values.has(key) ? values.get(key) : null);
    }),
  };
}

/** Ce qui suit un chiffre : la devise, « pièces » ou « cartons » ; rien pour un nombre de commandes. */
export function unitName(result: ChartResult): string {
  if (result.currency) {
    return result.currency;
  }

  return result.unit === 'cartons' ? 'cartons' : result.unit === 'quantity' ? 'pièces' : '';
}

export function formatNumber(value: number, digits: number = 2): string {
  return new Intl.NumberFormat('fr-FR', { maximumFractionDigits: digits }).format(value);
}

/** Texte d'une case CSV : guillemets doublés, et une formule saisie dans un nom reste du texte dans le tableur. */
function textCell(text: string): string {
  const safe = /^[=+\-@\t\r]/.test(text) ? '\'' + text : text;

  return '"' + safe.replace(/"/g, '""') + '"';
}

/** CSV lisible par Excel en français : point-virgule, virgule décimale et marque UTF-8. */
export function toCsv(result: ChartResult, table: ChartTable, dimensionLabel: string): string {
  const name = unitName(result);
  const unit = name ? ' (' + name + ')' : '';
  const header = [dimensionLabel].concat(result.series.map((series) => series.label + unit)).map(textCell);
  const rows = table.labels.map((label, row) => [textCell(label)].concat(table.columns.map((column) =>
    column[row] === null ? '' : String(column[row]).replace('.', ','))));

  return '\uFEFF' + [header].concat(rows).map((cells) => cells.join(';')).join('\r\n') + '\r\n';
}

export function fileName(title: string, extension: string): string {
  const clean = title.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

  return (clean.slice(0, 80) || 'statistiques').toLowerCase() + '.' + extension;
}

export function download(blob: Blob, name: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { BaseService } from 'src/app/services/base/base.service';
import { ChartResult, ReportDefinition, ReportingCatalog, SavedReport, SavedReports } from './statistics.models';

/**
 * Fourni par la page (et non à la racine) : chaque visite relit ainsi le jeton de la session en cours.
 */
@Injectable()
export class StatisticsService extends BaseService {

  constructor() {
    super('reporting');
  }

  catalog(): Observable<ReportingCatalog> {
    return this.get('reporting/catalog').pipe(map((response: any) => response.data));
  }

  savedReports(): Observable<SavedReports> {
    return this.get('reporting/saved-reports').pipe(map((response: any) => response.data));
  }

  saveReport(report: SavedReport): Observable<SavedReport> {
    const request = {
      name: report.name,
      metric: report.metric,
      dimension: report.dimension,
      chartType: report.chartType,
      datasets: report.datasets,
    };

    return this.post('reporting/saved-reports', request).pipe(map((response: any) => response.data));
  }

  deleteReport(id: number): Observable<any> {
    return this.delete('reporting/saved-reports/' + id);
  }

  analyze(definition: ReportDefinition, currencyId: number | null): Observable<ChartResult> {
    const request = {
      metric: definition.metric,
      dimension: definition.dimension,
      datasets: definition.datasets,
      currency_id: currencyId,
    };

    return this.post('reporting/analyze', request).pipe(map((response: any) => response.data));
  }
}

import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { BaseService } from 'src/app/services/base/base.service';
import { Cashflow, Figures, Follow, Natures, PlanData, PlanOverview, ProductsAnalysis, StockPlan } from './planning.models';

/**
 * Fourni par la page (et non à la racine) : chaque visite relit ainsi le jeton de la session en cours.
 */
@Injectable()
export class PlanningService extends BaseService {

  constructor() {
    super('planning');
  }

  overview(month: string, currencyId: number): Observable<PlanOverview> {
    return this.get('planning/overview?month=' + month + '&currency=' + currencyId).pipe(map((response: any) => response.data));
  }

  /** Calcul seul : ce que donneraient ces hypothèses, sans rien enregistrer. */
  simulate(data: PlanData): Observable<Figures> {
    return this.post('planning/simulate', { data }).pipe(map((response: any) => response.data));
  }

  save(month: string, currencyId: number, data: PlanData): Observable<PlanOverview> {
    return this.put('planning/plans', { month, currency: currencyId, data }).pipe(map((response: any) => response.data));
  }

  /** Trésorerie sur six mois ; avec `data`, le premier mois suit ces hypothèses (modifications pas encore enregistrées). */
  cashflow(month: string, currencyId: number, data?: PlanData): Observable<Cashflow> {
    return this.post('planning/cashflow', { month, currency: currencyId, data }).pipe(map((response: any) => response.data));
  }

  /** Stock et achats ; avec `data`, les réglages et le budget du brouillon (pas encore enregistrés). */
  stock(month: string, currencyId: number, data?: PlanData): Observable<StockPlan> {
    return this.post('planning/stock', { month, currency: currencyId, data }).pipe(map((response: any) => response.data));
  }

  products(currencyId: number): Observable<ProductsAnalysis> {
    return this.get('planning/products?currency=' + currencyId).pipe(map((response: any) => response.data));
  }

  follow(month: string, currencyId: number): Observable<Follow> {
    return this.get('planning/follow?month=' + month + '&currency=' + currencyId).pipe(map((response: any) => response.data));
  }

  /** Notes de bilan, sans clôturer. */
  saveReview(month: string, currencyId: number, review: { why: string, corrections: string }): Observable<Follow> {
    return this.put('planning/review', { month, currency: currencyId, review }).pipe(map((response: any) => response.data));
  }

  close(month: string, currencyId: number, review: { why: string, corrections: string }): Observable<Follow> {
    return this.put('planning/close', { month, currency: currencyId, review }).pipe(map((response: any) => response.data));
  }

  reopen(month: string, currencyId: number): Observable<Follow> {
    return this.put('planning/reopen', { month, currency: currencyId }).pipe(map((response: any) => response.data));
  }

  natures(): Observable<Natures> {
    return this.get('planning/expense-natures').pipe(map((response: any) => response.data));
  }

  saveNatures(natures: { [id: number]: string }): Observable<Natures> {
    return this.put('planning/expense-natures', { natures }).pipe(map((response: any) => response.data));
  }
}

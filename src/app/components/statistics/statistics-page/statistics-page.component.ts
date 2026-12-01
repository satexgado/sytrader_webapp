import { Component, NgZone, OnDestroy, OnInit } from '@angular/core';
import { forkJoin, Subscription } from 'rxjs';
import { take } from 'rxjs/operators';
import { DemoService } from 'src/app/services/account/demo.service';
import { SearchService } from 'src/app/services/base/search.service';
import { UtilService } from 'src/app/services/config/util.service';
import { ChartResult, ReportingCatalog, ReportingMetric, SavedReport, SavedReports } from '../statistics.models';
import { StatisticsService } from '../statistics.service';

declare var $: any;

const SAVE_WINDOW = '#modal__report_save';
const DELETE_WINDOW = '#modal__report_delete';

/** Tableaux de bord (statistiques et analyse) : choisir ou composer un rapport, lire son graphique, le garder. */
@Component({
  selector: 'app-statistics-page',
  templateUrl: './statistics-page.component.html',
  providers: [StatisticsService],
})
export class StatisticsPageComponent implements OnInit, OnDestroy {
  catalog: ReportingCatalog;
  reports: SavedReports;
  report: SavedReport | null = null;
  result: ChartResult | null = null;
  currency = 'XOF';
  pickerOpen = false;
  pickerView: 'default' | 'mine' = 'default';
  settingsOpen = false;
  /** Rapport dont partent les paramètres du graphique. */
  settingsSource: SavedReport | null = null;
  loadingPage = true;
  loadingChart = false;
  /** Réglages refusés par le serveur : le même envoi serait refusé de nouveau. */
  refusal = '';

  saveName = '';
  pendingDelete: SavedReport | null = null;
  saving = false;
  deleting = false;

  /** Échec du chargement de la page, puis d'un graphique : chacun propose de réessayer. */
  pageLoad = { loadError: false, retry: () => this.load() };
  chartLoad = { loadError: false, retry: () => this.analyze() };

  private pageRequest: Subscription;
  private chartRequest: Subscription;
  private currencyRequest: Subscription;
  /** Feuille A4 en largeur tant que la page est ouverte (le thème demande de l'A3 partout). */
  private paper: HTMLStyleElement;

  constructor(
    private service: StatisticsService,
    private utilService: UtilService,
    private searchService: SearchService,
    private zone: NgZone,
    // Marque la page en démonstration : les boutons d'enregistrement et de suppression y sont masqués.
    demo: DemoService
  ) { }

  ngOnInit(): void {
    this.service.setPageTitle('Tableaux de bord');
    this.searchService.show = false;
    // Repère pour la feuille d'impression.
    document.body.setAttribute('data-page', 'statistics');
    this.paper = document.createElement('style');
    this.paper.textContent = '@page { size: A4 landscape; margin: 10mm; }';
    document.head.appendChild(this.paper);
    // Une confirmation fermée, quelle que soit la façon, ramène à la liste des rapports.
    $(document).on('hidden.bs.modal.statistics', DELETE_WINDOW, () => this.zone.run(() => {
      this.pendingDelete = null;
      this.pickerView = 'mine';
      this.pickerOpen = true;
    }));
    this.load();
  }

  ngOnDestroy(): void {
    $(document).off('.statistics');
    // Page quittée avec une fenêtre ouverte (bouton « précédent ») : son voile ne doit pas rester sur la suivante.
    // La fenêtre est déjà retirée de la page à ce moment ; on le reconnaît au repère posé sur le corps.
    if ($('body').hasClass('modal-open')) {
      $('.modal-backdrop').remove();
      $('body').removeClass('modal-open').css('padding-right', '');
    }
    document.body.removeAttribute('data-page');
    this.paper.remove();
    [this.pageRequest, this.chartRequest, this.currencyRequest].forEach((request) => request && request.unsubscribe());
  }

  get metric(): ReportingMetric | undefined {
    return this.report && this.catalog.metrics.find((metric) => metric.key === this.report.metric);
  }

  /** La devise ne concerne que les montants : le choix disparaît pour les autres rapports. */
  get usesCurrency(): boolean {
    return !this.report || !!(this.metric && this.metric.hasCurrency);
  }

  get isEmpty(): boolean {
    return !!this.result && !this.result.series.some((series) => series.points.some((point) => point.value !== 0));
  }

  get sorted(): boolean {
    return this.report.datasets.some((dataset) => !!dataset.sort);
  }

  get limited(): boolean {
    return this.report.datasets.some((dataset) => !!dataset.limit);
  }

  load(): void {
    this.loadingPage = true;
    this.pageLoad.loadError = false;
    this.pageRequest = forkJoin([this.service.catalog(), this.service.savedReports()]).subscribe(
      ([catalog, reports]) => {
        this.catalog = catalog;
        this.reports = reports;
        // S'ouvre sur la devise de la boutique quand elle est proposée (XOF ou GMD).
        this.currencyRequest = this.utilService.defaultCurrency.pipe(take(1)).subscribe((id: number) => {
          const shop = catalog.currencies.find((currency) => currency.id == id);
          this.currency = shop ? shop.code : catalog.currencies[0].code;
          this.loadingPage = false;
          this.pickerOpen = true;
        });
      },
      () => {
        this.loadingPage = false;
        this.pageLoad.loadError = true;
      }
    );
  }

  openPicker(): void {
    this.settingsOpen = false;
    this.pickerOpen = true;
  }

  openSettings(): void {
    this.pickerOpen = false;
    this.settingsOpen = true;
  }

  choose(report: SavedReport): void {
    this.report = report;
    // Une copie : revenir sur le même rapport repart de ses réglages d'origine.
    this.settingsSource = { ...report };
    this.pickerOpen = false;
    this.analyze();
  }

  /** « Personnaliser » : les paramètres reprennent ce rapport, sans rien afficher tant qu'on n'a pas validé. */
  customise(report: SavedReport): void {
    this.settingsSource = { ...report };
    this.openSettings();
  }

  apply(report: SavedReport): void {
    this.report = report;
    this.settingsOpen = false;
    this.analyze();
  }

  changeCurrency(code: string): void {
    this.currency = code;
    if (this.report) {
      this.analyze();
    }
  }

  analyze(): void {
    // Un choix plus récent remplace la demande en cours.
    if (this.chartRequest) {
      this.chartRequest.unsubscribe();
    }
    this.result = null;
    this.loadingChart = true;
    this.chartLoad.loadError = false;
    this.refusal = '';

    const currency = this.catalog.currencies.find((item) => item.code === this.currency);
    const currencyId = this.metric && this.metric.hasCurrency && currency ? currency.id : null;

    this.chartRequest = this.service.analyze(this.report, currencyId).subscribe(
      (result) => {
        this.result = result;
        this.loadingChart = false;
      },
      (error: any) => {
        this.loadingChart = false;
        if (error && error.status === 422) {
          // Un message « errors » vient du contrôle automatique, en anglais : une phrase générale le remplace.
          const body = error.error || {};
          this.refusal = !body.errors && body.message ? body.message : 'Vérifiez les paramètres du graphique.';
        } else {
          this.chartLoad.loadError = true;
        }
      }
    );
  }

  askSave(): void {
    this.saveName = this.report.id ? (this.report.name + ' (copie)').slice(0, 150) : this.report.name.slice(0, 150);
    $(SAVE_WINDOW).modal('show');
  }

  save(): void {
    const name = this.saveName.trim();
    if (!name || this.saving) {
      return;
    }
    const shown = this.report;
    this.saving = true;
    this.service.saveReport({ ...shown, name }).subscribe(
      (saved) => {
        this.saving = false;
        this.reports = { ...this.reports, mine: [saved].concat(this.reports.mine) };
        // Le graphique affiché porte désormais le nom enregistré, sauf si un autre a été choisi entre-temps.
        if (this.report === shown) {
          this.report = saved;
          this.settingsSource = { ...saved };
        }
        $(SAVE_WINDOW).modal('hide');
        this.service.notification('success', 'Rapport enregistré dans « Mes rapports ».');
      },
      () => {
        this.saving = false;
        this.service.notification('error', "Impossible d'enregistrer ce rapport.");
      }
    );
  }

  askDelete(report: SavedReport): void {
    this.pendingDelete = report;
    this.pickerOpen = false;
    $(DELETE_WINDOW).modal('show');
  }

  confirmDelete(): void {
    const target = this.pendingDelete;
    if (!target || this.deleting) {
      return;
    }
    this.deleting = true;
    this.service.deleteReport(target.id).subscribe(
      () => {
        this.deleting = false;
        this.reports = { ...this.reports, mine: this.reports.mine.filter((report) => report.id !== target.id) };
        // Le graphique reste affiché, mais n'est plus un rapport enregistré.
        if (this.report && this.report.id === target.id) {
          this.report.id = null;
        }
        $(DELETE_WINDOW).modal('hide');
        this.service.notification('success', 'Rapport supprimé.');
      },
      () => {
        this.deleting = false;
        $(DELETE_WINDOW).modal('hide');
        this.service.notification('error', 'Impossible de supprimer ce rapport.');
      }
    );
  }
}

import { Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { SavedReport, SavedReports } from '../statistics.models';

interface ReportGroup {
  label: string;
  reports: SavedReport[];
}

/** Liste des rapports : ceux fournis, rangés par catégorie, et ceux de l'utilisateur. */
@Component({
  selector: 'app-report-picker',
  templateUrl: './report-picker.component.html',
})
export class ReportPickerComponent implements OnChanges {
  @Input() reports: SavedReports;
  @Input() categories: { [key: string]: string } = {};
  @Input() activeId: number | null = null;
  /** Onglet montré, gardé par la page : on y revient après une confirmation. */
  @Input() view: 'default' | 'mine' = 'default';
  @Output() viewChange = new EventEmitter<'default' | 'mine'>();
  @Output() chosen = new EventEmitter<SavedReport>();
  @Output() customised = new EventEmitter<SavedReport>();
  @Output() removed = new EventEmitter<SavedReport>();

  groups: ReportGroup[] = [];

  ngOnChanges(): void {
    const list = (this.reports && this.reports.default) || [];
    const keys = Object.keys(this.categories || {});
    this.groups = keys
      .map((key) => ({ label: this.categories[key], reports: list.filter((report) => report.category === key) }))
      .filter((group) => group.reports.length);

    const others = list.filter((report) => keys.indexOf(report.category) < 0);
    if (others.length) {
      this.groups.push({ label: 'Autres', reports: others });
    }
  }

  show(view: 'default' | 'mine'): void {
    this.view = view;
    this.viewChange.emit(view);
  }

  trackById(index: number, report: SavedReport): number {
    return report.id;
  }
}

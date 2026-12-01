import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from 'src/app/shared-module/shared.module';
import { ChartCardComponent } from './chart-card/chart-card.component';
import { ChartSettingsComponent } from './chart-settings/chart-settings.component';
import { ReportPickerComponent } from './report-picker/report-picker.component';
import { SidePanelComponent } from './side-panel/side-panel.component';
import { StatisticsPageComponent } from './statistics-page/statistics-page.component';

const routes: Routes = [
  { path: '', component: StatisticsPageComponent },
  // Les adresses des anciens tableaux de bord (ventes, finances, dépenses, stock) mènent à la page.
  { path: '**', redirectTo: '' },
];

@NgModule({
  declarations: [StatisticsPageComponent, ReportPickerComponent, ChartCardComponent, ChartSettingsComponent, SidePanelComponent],
  imports: [
    SharedModule,
    RouterModule.forChild(routes),
  ],
})
export class StatisticsModule { }

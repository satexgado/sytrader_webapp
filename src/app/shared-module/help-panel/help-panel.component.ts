import { Component, ElementRef, HostListener, OnDestroy, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { helpFor, ScreenHelp } from 'src/app/services/shared/help-content';
import { TourService } from 'src/app/services/shared/tour.service';

/**
 * Bouton « Aide » de l'en-tête et son panneau : ce que fait l'écran ouvert, ses tâches fréquentes, un lien vers le
 * guide complet et la visite guidée. Le panneau est déplacé à la fin de la page pour passer au-dessus du menu.
 */
@Component({
  selector: 'app-help-panel',
  template: `
    <button #opener type="button" class="bk-help-button" data-tour="help" aria-haspopup="dialog"
      [attr.aria-expanded]="open" aria-controls="bk-help-panel" (click)="toggle()" title="Aide sur cet écran" aria-label="Aide sur cet écran">
      <i class="far fa-question-circle" aria-hidden="true"></i><span class="bk-help-button-text">Aide</span>
    </button>
    <div #layer class="bk-help-layer" [hidden]="!open">
      <div class="bk-help-backdrop" (click)="hide()" aria-hidden="true"></div>
      <aside id="bk-help-panel" class="bk-help-panel" role="dialog" aria-modal="false" aria-labelledby="bk-help-title"
        tabindex="-1" #panel>
        <header class="bk-help-head">
          <p class="bk-help-kicker">Aide</p>
          <h2 id="bk-help-title" class="bk-help-title">{{ help?.title || 'Cet écran' }}</h2>
          <button type="button" class="bk-help-close" aria-label="Fermer l'aide" (click)="hide()">&times;</button>
        </header>
        <ng-container *ngIf="help; else noHelp">
          <p class="bk-help-what">{{ help.what }}</p>
          <h3 class="bk-help-subtitle">Tâches fréquentes</h3>
          <ol class="bk-help-tasks">
            <li *ngFor="let task of help.tasks">{{ task }}</li>
          </ol>
        </ng-container>
        <ng-template #noHelp>
          <p class="bk-help-what">Le guide de votre rôle explique les écrans et les mots de la boutique.</p>
        </ng-template>
        <div class="bk-help-links">
          <a routerLink="/aide" class="btn btn-light" (click)="hide()"><i class="fas fa-book-open mr-2" aria-hidden="true"></i>Guide complet et lexique</a>
          <button *ngIf="tour.available()" type="button" class="btn btn-light" (click)="startTour()">
            <i class="fas fa-route mr-2" aria-hidden="true"></i>Revoir la visite guidée
          </button>
        </div>
      </aside>
    </div>
  `,
})
export class HelpPanelComponent implements OnDestroy {
  @ViewChild('opener', { static: true }) opener: ElementRef<HTMLButtonElement>;
  @ViewChild('layer', { static: true }) layer: ElementRef<HTMLElement>;
  @ViewChild('panel', { static: true }) panel: ElementRef<HTMLElement>;

  open = false;
  help: ScreenHelp | null = null;

  constructor(public tour: TourService, private router: Router) { }

  toggle(): void {
    if (this.open) {
      this.hide();
      return;
    }
    if (this.layer.nativeElement.parentElement !== document.body) {
      document.body.appendChild(this.layer.nativeElement);
    }
    this.help = helpFor(this.router.url);
    this.open = true;
    setTimeout(() => this.panel.nativeElement.focus());
  }

  hide(): void {
    if (!this.open) {
      return;
    }
    this.open = false;
    this.opener.nativeElement.focus();
  }

  startTour(): void {
    this.open = false;
    this.tour.start();
  }

  @HostListener('document:keydown.escape')
  escape(): void {
    this.hide();
  }

  ngOnDestroy(): void {
    this.layer.nativeElement.remove();
  }
}

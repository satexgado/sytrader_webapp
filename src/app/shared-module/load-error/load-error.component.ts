import { Component, Input } from '@angular/core';

/** Message affiché quand le chargement d'une page a échoué, avec un bouton pour réessayer. */
@Component({
  selector: 'app-load-error',
  template: `
    <div *ngIf="service?.loadError" class="bk-load-error" role="alert">
      <p><strong>Impossible de charger les données.</strong> Vérifiez la connexion, puis réessayez.</p>
      <button type="button" class="btn btn-primary" (click)="service.retry()">Réessayer</button>
    </div>
  `,
})
export class LoadErrorComponent {
  @Input() service: any;
}

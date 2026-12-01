import { Component, Input } from '@angular/core';

export interface SummaryBadge {
  text: string;
  /** Couleur du badge ; le texte dit toujours l'état, la couleur ne fait que l'accompagner. */
  tone: 'ok' | 'bad' | 'warn' | 'info' | 'mute';
}

/**
 * En-tête des fiches (commande, client, article, personnel) : nom et état, une ligne de contexte, les coordonnées,
 * et à droite le chiffre qui compte avec son action (élément marqué « summaryAside »).
 */
@Component({
  selector: 'app-summary-card',
  template: `
    <section class="card bk-sum">
      <div class="bk-sum-main">
        <img *ngIf="picture" class="bk-sum-picture" [src]="picture" alt="">
        <div class="bk-sum-text">
          <div class="bk-sum-title">
            <h2>{{ name }}</h2>
            <span *ngFor="let badge of badges; trackBy: trackByText" class="bk-badge is-{{ badge.tone }}">{{ badge.text }}</span>
          </div>
          <p *ngIf="subtitle" class="bk-sum-subtitle">{{ subtitle }}</p>
          <ul *ngIf="phone || email || address" class="bk-sum-contacts">
            <li *ngIf="phone">
              <a [href]="'tel:' + dialled" [attr.aria-label]="'Appeler le ' + phone">
                <i class="fas fa-phone" aria-hidden="true"></i> {{ phone }}
              </a>
            </li>
            <li *ngIf="email">
              <a [href]="'mailto:' + email" [attr.aria-label]="'Écrire à ' + email">
                <i class="fas fa-envelope" aria-hidden="true"></i> {{ email }}
              </a>
            </li>
            <li *ngIf="address">
              <span><i class="fas fa-map-marker-alt" aria-hidden="true"></i> <span class="sr-only">Adresse : </span>{{ address }}</span>
            </li>
          </ul>
          <ng-content></ng-content>
        </div>
      </div>
      <div class="bk-sum-aside"><ng-content select="[summaryAside]"></ng-content></div>
    </section>
  `,
})
export class SummaryCardComponent {
  @Input() name = '';
  @Input() badges: SummaryBadge[] = [];
  @Input() subtitle = '';
  @Input() phone: string | null = null;
  @Input() email: string | null = null;
  @Input() address: string | null = null;
  @Input() picture: string | null = null;

  /** Numéro tel qu'il se compose : sans les espaces de présentation. */
  get dialled(): string {
    return String(this.phone).replace(/\s+/g, '');
  }

  trackByText(index: number, badge: SummaryBadge): string {
    return badge.text;
  }
}

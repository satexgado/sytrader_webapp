import { AfterViewChecked, Component, ElementRef, HostListener, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { TourStep } from 'src/app/services/shared/help-content';
import { TourService } from 'src/app/services/shared/tour.service';

/**
 * Visite guidée : chaque étape éclaire un élément de la page et l'explique dans une carte. Posée dans l'en-tête de
 * chaque page, elle reprend la visite là où elle en est après un changement de page. Son calque est déplacé à la fin
 * de la page pour passer au-dessus du menu et des fenêtres.
 */
@Component({
  selector: 'app-tour',
  template: `
    <div *ngIf="step" class="bk-tour" [class.is-centered]="!spot">
      <div *ngIf="spot" class="bk-tour-spot" aria-hidden="true"
        [style.top.px]="spot.top" [style.left.px]="spot.left" [style.width.px]="spot.width" [style.height.px]="spot.height"></div>
      <section #cardEl class="bk-tour-card" role="dialog" aria-modal="true" aria-labelledby="bk-tour-title"
        aria-describedby="bk-tour-text" tabindex="-1" [style.top.px]="card?.top" [style.left.px]="card?.left"
        (keydown)="trap($event)">
        <p class="bk-tour-count">Étape {{ tour.index + 1 }} sur {{ steps.length }}</p>
        <h2 id="bk-tour-title" class="bk-tour-title">{{ step.title }}</h2>
        <p id="bk-tour-text" class="bk-tour-text">{{ step.text }}</p>
        <div class="bk-tour-actions">
          <button type="button" class="btn btn-link bk-tour-skip" (click)="close()">
            {{ last ? 'Fermer' : 'Passer la visite' }}
          </button>
          <span class="bk-tour-nav">
            <button *ngIf="tour.index > 0" type="button" class="btn btn-light" (click)="go(-1)">Précédent</button>
            <button type="button" class="btn btn-primary" (click)="last ? close() : go(1)">{{ last ? 'Terminer' : 'Suivant' }}</button>
          </span>
        </div>
      </section>
    </div>
  `,
})
export class TourComponent implements OnInit, OnDestroy, AfterViewChecked {
  @ViewChild('cardEl') cardRef: ElementRef<HTMLElement>;

  steps: TourStep[] = [];
  step: TourStep | null = null;
  spot: { top: number, left: number, width: number, height: number } | null = null;
  card: { top: number, left: number } | null = null;

  private subscription: Subscription;
  private target: HTMLElement | null = null;
  private search: any;
  private focusPending = false;

  constructor(public tour: TourService, private router: Router, private host: ElementRef<HTMLElement>) { }

  get last(): boolean {
    return this.tour.index >= this.steps.length - 1;
  }

  ngOnInit(): void {
    document.body.appendChild(this.host.nativeElement);
    this.subscription = this.tour.steps.subscribe((steps) => {
      this.steps = steps;
      this.show();
    });
    // La première fois à l'accueil, pour les comptes qui ne l'ont jamais vue.
    if (this.path(this.router.url) === '/') {
      setTimeout(() => this.tour.offer());
    }
  }

  ngOnDestroy(): void {
    clearTimeout(this.search);
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
    this.host.nativeElement.remove();
  }

  ngAfterViewChecked(): void {
    if (this.focusPending && this.cardRef) {
      this.focusPending = false;
      this.cardRef.nativeElement.focus();
    }
  }

  go(move: number): void {
    this.tour.index = Math.max(0, Math.min(this.steps.length - 1, this.tour.index + move));
    this.show();
  }

  close(): void {
    this.tour.close();
  }

  private path(url: string): string {
    return (url || '/').split('?')[0].split('#')[0];
  }

  /** Étape courante : la page de l'étape (ou de la précédente qui en donne une), puis l'élément à éclairer. */
  private show(): void {
    clearTimeout(this.search);
    this.target = null;
    this.spot = null;
    if (!this.steps.length) {
      this.step = null;
      return;
    }
    const route = this.routeOf(this.tour.index);
    if (route && this.path(this.router.url) !== route.route) {
      // Cette page est quittée : l'en-tête de la page suivante reprend l'étape.
      this.step = null;
      this.router.navigate([route.route], { queryParams: route.queryParams });
      return;
    }
    this.step = this.steps[this.tour.index];
    this.card = null;
    this.focusPending = true;
    this.find(this.step, Date.now());
  }

  private routeOf(index: number): TourStep | null {
    for (let i = index; i >= 0; i--) {
      if (this.steps[i].route) {
        return this.steps[i];
      }
    }

    return null;
  }

  /** L'élément peut arriver après la page (données chargées) : on le cherche un moment, puis l'étape se centre. */
  private find(step: TourStep, since: number): void {
    const element = step.target ? document.querySelector(step.target) as HTMLElement : null;
    if (element && this.visible(element)) {
      this.target = element;
      const rect = element.getBoundingClientRect();
      if (rect.top < 0 || rect.bottom > window.innerHeight) {
        element.scrollIntoView({ block: 'center' });
      }
      this.place();
      return;
    }
    if (step.target && Date.now() - since < 3000) {
      this.search = setTimeout(() => this.find(step, since), 150);
      return;
    }
    this.place();
  }

  /** Visible à l'écran : le menu replié du téléphone est hors de l'écran, l'étape se centre alors. */
  private visible(element: HTMLElement): boolean {
    const rect = element.getBoundingClientRect();

    return rect.width > 0 && rect.height > 0 && rect.right > 0 && rect.left < window.innerWidth;
  }

  @HostListener('window:resize')
  @HostListener('window:scroll')
  place(): void {
    if (!this.step) {
      return;
    }
    if (!this.target) {
      this.spot = null;
      this.card = null;
      return;
    }
    const rect = this.target.getBoundingClientRect();
    const pad = 6;
    this.spot = { top: rect.top - pad, left: rect.left - pad, width: rect.width + pad * 2, height: rect.height + pad * 2 };
    const width = Math.min(360, window.innerWidth - 24);
    const height = 220;
    let top = rect.bottom + 14;
    if (top + height > window.innerHeight) {
      top = rect.top - height - 14;
    }
    if (top < 12) {
      // Élément haut comme l'écran : la carte se met à côté, ou en bas.
      top = Math.max(12, window.innerHeight - height - 12);
    }
    let left = rect.left;
    if (rect.right + width + 24 < window.innerWidth && rect.height > window.innerHeight / 2) {
      left = rect.right + 14;
    }
    this.card = { top, left: Math.max(12, Math.min(left, window.innerWidth - width - 12)) };
  }

  @HostListener('document:keydown.escape')
  escape(): void {
    if (this.step) {
      this.close();
    }
  }

  /** La touche Tab reste dans la carte tant qu'elle est ouverte. */
  trap(event: KeyboardEvent): void {
    if (event.key !== 'Tab' || !this.cardRef) {
      return;
    }
    const buttons = Array.from(this.cardRef.nativeElement.querySelectorAll('button')) as HTMLElement[];
    if (!buttons.length) {
      return;
    }
    const first = buttons[0];
    const lastButton = buttons[buttons.length - 1];
    if (event.shiftKey && (document.activeElement === first || document.activeElement === this.cardRef.nativeElement)) {
      event.preventDefault();
      lastButton.focus();
    } else if (!event.shiftKey && document.activeElement === lastButton) {
      event.preventDefault();
      first.focus();
    }
  }
}

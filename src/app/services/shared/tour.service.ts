import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { take } from 'rxjs/operators';
import { AccountService } from '../account/account.service';
import { DemoService } from '../account/demo.service';
import { TourStep, TOURS } from './help-content';

/**
 * Visite guidée du rôle connecté. Elle s'ouvre d'elle-même une fois, à l'accueil, puis se relance depuis l'aide.
 * « Déjà vue » est retenu par compte sur le serveur ; dans la démonstration publique, où les comptes sont partagés,
 * par appareil (le serveur y refuse d'ailleurs l'écriture).
 */
@Injectable({
  providedIn: 'root',
})
export class TourService {
  /** Étapes de la visite en cours ; vide quand aucune visite n'est ouverte. */
  steps = new BehaviorSubject<TourStep[]>([]);
  /** Étape montrée. La visite passe d'une page à l'autre : chaque en-tête de page la reprend là où elle en est. */
  index = 0;
  private offered = false;

  constructor(private accountService: AccountService, private demo: DemoService) { }

  get active(): boolean {
    return this.steps.value.length > 0;
  }

  /** Le rôle connecté a-t-il une visite ? */
  available(profile: any = this.accountService.profile.value): boolean {
    return !!(profile && TOURS[profile.user_type_id]);
  }

  start(): void {
    const profile = this.accountService.profile.value;
    if (this.available(profile)) {
      this.index = 0;
      this.steps.next(TOURS[profile.user_type_id]);
    }
  }

  /** À l'accueil : ouvre la visite si ce compte (ou cet appareil, en démonstration) ne l'a jamais vue. */
  offer(): void {
    const profile = this.accountService.profile.value;
    if (this.offered || this.active || !this.available(profile)) {
      return;
    }
    this.offered = true;
    this.demo.accounts.pipe(take(1)).subscribe((accounts: any[]) => {
      const seen = accounts.length ? this.seenOnDevice(profile) : !!profile.tour_seen_at;
      if (!seen) {
        this.start();
      }
    });
  }

  /** Terminée ou passée : elle ne s'ouvrira plus d'elle-même. */
  close(): void {
    const profile = this.accountService.profile.value;
    this.steps.next([]);
    if (!profile) {
      return;
    }
    this.demo.accounts.pipe(take(1)).subscribe((accounts: any[]) => {
      if (accounts.length) {
        this.rememberOnDevice(profile);
      } else if (!profile.tour_seen_at) {
        this.accountService.mark_tour_seen().subscribe((res: any) => {
          if (res?.success && res.data?.user) {
            this.accountService.keepProfile(res.data.user);
          }
        }, () => {
          // Sans réponse, la visite sera simplement reproposée à la prochaine connexion.
        });
      }
    });
  }

  private key(profile: any): string {
    return 'bk-tour-seen-' + profile.user_type_id;
  }

  private seenOnDevice(profile: any): boolean {
    try {
      return localStorage.getItem(this.key(profile)) === '1';
    } catch (error) {
      return true;
    }
  }

  private rememberOnDevice(profile: any): void {
    try {
      localStorage.setItem(this.key(profile), '1');
    } catch (error) {
      // Stockage indisponible : rien à retenir.
    }
  }
}

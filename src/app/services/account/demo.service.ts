import { Injectable } from '@angular/core';
import { ReplaySubject } from 'rxjs';
import { timeout } from 'rxjs/operators';
import { AccountService } from './account.service';

/**
 * Démonstration publique : le serveur propose des comptes à choisir seulement dans ce cas. La page est alors marquée
 * (body[data-demo]) et les styles masquent les boutons qui modifient les profils et les réglages. C'est le serveur qui
 * refuse ces écritures ; l'interface évite seulement de les proposer.
 */
@Injectable({
  providedIn: 'root',
})
export class DemoService {
  /** Comptes proposés à la connexion ; vide hors démonstration ou si la question reste sans réponse. */
  accounts = new ReplaySubject<any[]>(1);

  constructor(private accountService: AccountService) {
    // D'après la dernière réponse de cet onglet, pour ne pas montrer les boutons le temps de la nouvelle.
    this.mark(this.remembered());
    this.accountService.demo_accounts().pipe(timeout(6000)).subscribe(
      (res: any) => {
        const accounts = res?.success ? res.data : [];
        this.mark(accounts.length > 0);
        this.accounts.next(accounts);
      },
      (error: any) => {
        // « Introuvable » : ce n'est pas une démonstration.
        if (error?.status === 404) {
          this.mark(false);
        }
        this.accounts.next([]);
      }
    );
  }

  private mark(demo: boolean) {
    if (demo) {
      document.body.setAttribute('data-demo', '');
    } else {
      document.body.removeAttribute('data-demo');
    }
    try {
      sessionStorage.setItem('demo', demo ? '1' : '0');
    } catch (error) {
      // Stockage indisponible : la question sera simplement reposée.
    }
  }

  private remembered(): boolean {
    try {
      return sessionStorage.getItem('demo') === '1';
    } catch (error) {
      return false;
    }
  }
}

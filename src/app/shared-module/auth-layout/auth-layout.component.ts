import { Component, OnDestroy, OnInit } from '@angular/core';
import { DemoService } from 'src/app/services/account/demo.service';

/**
 * Pages de connexion : à gauche, l'application floutée et sa présentation ; à droite, le contenu de la page.
 * Sur téléphone, la présentation devient un bandeau au-dessus.
 */
@Component({
  selector: 'app-auth-layout',
  template: `
    <div class="bk-auth">
      <aside class="bk-auth-side">
        <div class="bk-auth-intro">
          <a routerLink="/" class="bk-auth-logo"><img src="assets/images/logo/logo.png" alt="Boutik"></a>
          <p class="bk-auth-headline">Gérez votre boutique</p>
          <ul class="bk-auth-points">
            <li><i class="fas fa-cash-register" aria-hidden="true"></i>
              <span><strong>Ventes</strong> Encaisser en quelques gestes</span></li>
            <li><i class="fas fa-warehouse" aria-hidden="true"></i>
              <span><strong>Stock</strong> Entrées, sorties et inventaire</span></li>
            <li><i class="fas fa-donate" aria-hidden="true"></i>
              <span><strong>Finances</strong> Dépenses, dettes et tableaux de bord</span></li>
          </ul>
        </div>
      </aside>
      <main class="bk-auth-panel">
        <div class="bk-auth-content">
          <ng-content></ng-content>
        </div>
        <p class="bk-auth-foot">Boutik — version démo</p>
      </main>
    </div>
  `,
})
export class AuthLayoutComponent implements OnInit, OnDestroy {
  // La mention « version démo » et les éléments fermés dépendent de la réponse du serveur.
  constructor(demo: DemoService) { }

  ngOnInit(): void {
    // Le panneau porte sa propre mention : le pied de page général est masqué.
    document.body.classList.add('bk-auth-page');
  }

  ngOnDestroy(): void {
    document.body.classList.remove('bk-auth-page');
  }
}

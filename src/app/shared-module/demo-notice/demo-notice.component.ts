import { Component } from '@angular/core';
import { DemoService } from 'src/app/services/account/demo.service';

/** Mention affichée en démonstration sur les pages dont les modifications sont fermées (masquée sinon). */
@Component({
  selector: 'app-demo-notice',
  template: `
    <p class="bk-demo-note" role="note">
      <i class="fas fa-lock" aria-hidden="true"></i> Lecture seule dans la démonstration.
    </p>
  `,
})
export class DemoNoticeComponent {
  // Chaque page en lecture seule porte cette mention : le service interroge le serveur à la première.
  // (Il ne peut pas être créé au démarrage : les services partagés ne sont prêts qu'ensuite.)
  constructor(demo: DemoService) { }
}

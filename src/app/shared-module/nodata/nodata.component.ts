import { Component, EventEmitter, Input, Output } from '@angular/core';

/**
 * État vide d'une liste : ce qui manque (titre), à quoi sert la liste (message) et l'action qui la remplit
 * (lien `actionLink` ou événement `action`). Une recherche sans résultat le dit et ne propose pas d'action.
 */
@Component({
  selector: 'app-nodata',
  templateUrl: './nodata.component.html',
  styleUrls: ['./nodata.component.css']
})
export class NodataComponent {
  @Input() title: string;
  @Input() message: string;
  @Input() searchKeyword: string;
  /** Icône Font Awesome (« fa-box »…). */
  @Input() icon = 'fa-inbox';
  @Input() actionLabel: string;
  @Input() actionLink: string;
  /** Action masquée en démonstration publique, comme le bouton de la page qu'elle répète. */
  @Input() locked = false;
  @Output() action = new EventEmitter<void>();
}

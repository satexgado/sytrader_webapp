import { Component, EventEmitter, Input, Output } from '@angular/core';

/**
 * Fenêtre de confirmation partagée : un titre qui nomme l'action et l'objet, la conséquence (contenu projeté),
 * la mention « définitive » si on ne peut pas revenir en arrière, un bouton « Retour » neutre et un bouton d'action
 * libellé, rouge seulement s'il détruit. S'ouvre comme avant : data-toggle="modal" data-target="#<modalId>".
 */
@Component({
  selector: 'app-confirm',
  templateUrl: './confirm.component.html',
})
export class ConfirmComponent {
  @Input() modalId: string;
  @Input() title: string;
  /** Libellé du bouton d'action : un verbe et son objet (« Supprimer le client »), jamais « Oui ». */
  @Input() action = 'Confirmer';
  /** Action qui détruit ou retire quelque chose : bouton rouge. */
  @Input() danger = false;
  /** Action sans retour possible : la fenêtre le dit. */
  @Input() final = false;
  @Input() busy = false;
  @Output() confirm = new EventEmitter<void>();
}

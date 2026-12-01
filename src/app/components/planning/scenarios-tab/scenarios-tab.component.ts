import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Figures, PlanData } from '../planning.models';

/** Les trois scénarios côte à côte : le réaliste est le plan, prudent et optimiste en sont des écarts réglables. */
@Component({
  selector: 'app-scenarios-tab',
  templateUrl: './scenarios-tab.component.html',
})
export class ScenariosTabComponent {
  @Input() draft: PlanData;
  @Input() figures: Figures;
  @Input() currency = 'XOF';
  @Input() readonly = false;
  @Output() changed = new EventEmitter<void>();

  readonly columns = [
    { key: 'prudent', label: 'Prudent', hint: 'Ventes faibles, retards d\'encaissement possibles' },
    { key: 'realistic', label: 'Réaliste', hint: 'Conforme aux résultats habituels (votre plan)' },
    { key: 'optimistic', label: 'Optimiste', hint: 'Forte demande, bonne communication' },
  ];

  readonly levers = [
    { key: 'sales_pct', label: 'Nombre de ventes', unit: '%' },
    { key: 'basket_pct', label: 'Panier moyen', unit: '%' },
    { key: 'expenses_pct', label: 'Dépenses fixes, publicité, exceptionnelles', unit: '%' },
    { key: 'collection_points', label: 'Part encaissée dans le mois', unit: 'points' },
  ];
}

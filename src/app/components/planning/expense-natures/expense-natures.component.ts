import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { Natures } from '../planning.models';
import { PlanningService } from '../planning.service';

/** Description de chaque nature, pour choisir sans hésiter. */
const HELP: { [key: string]: string } = {
  fixed: 'revient chaque mois quelle que soit l\'activité : loyer, salaires, électricité, abonnements.',
  variable: 'suit les ventes : transport, emballages, commissions, livraison.',
  marketing: 'publicité, promotions, événements.',
  exceptional: 'ne revient pas chaque mois : travaux, équipement, réparation.',
  purchase: 'achat de marchandises : une sortie d\'argent, mais pas une charge (le coût des articles vendus est calculé à part).',
  transfer: 'mouvement entre caisses : jamais une dépense.',
};

/** Avant de planifier : chaque catégorie de dépenses reçoit sa nature (réglage fait une seule fois). */
@Component({
  selector: 'app-expense-natures',
  templateUrl: './expense-natures.component.html',
})
export class ExpenseNaturesComponent implements OnInit {
  @Output() done = new EventEmitter<void>();

  data: Natures | null = null;
  /** Choix en cours : identifiant de catégorie → nature. */
  choices: { [id: number]: string } = {};
  loading = true;
  saving = false;
  pageLoad = { loadError: false, retry: () => this.load() };

  constructor(private service: PlanningService) { }

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading = true;
    this.pageLoad.loadError = false;
    this.service.natures().subscribe(
      (data) => {
        this.data = data;
        this.choices = {};
        data.categories.forEach((category) => this.choices[category.id] = category.nature || '');
        this.loading = false;
      },
      () => {
        this.loading = false;
        this.pageLoad.loadError = true;
      }
    );
  }

  help(key: string): string {
    return HELP[key] || '';
  }

  get complete(): boolean {
    return !!this.data && this.data.categories.every((category) => !!this.choices[category.id]);
  }

  save(): void {
    if (!this.complete || this.saving) {
      return;
    }

    this.saving = true;
    this.service.saveNatures(this.choices).subscribe(
      () => {
        this.saving = false;
        this.done.emit();
      },
      (error: any) => {
        this.saving = false;
        const message = error && error.error && error.error.message ? error.error.message : 'Les natures n\'ont pas pu être enregistrées.';
        this.service.create_notification('error', message, true, 6000);
      }
    );
  }
}

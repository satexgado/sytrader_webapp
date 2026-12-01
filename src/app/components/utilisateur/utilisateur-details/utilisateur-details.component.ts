import { BaseComponent } from 'src/app/shared-module/base.component';
import { ActivatedRoute } from '@angular/router';
import { FormBuilder } from '@angular/forms';
import { Component, OnInit } from '@angular/core';
import { UserService } from 'src/app/services/account/user.service';
import { SummaryBadge } from 'src/app/shared-module/summary-card/summary-card.component';

@Component({
  selector: 'app-utilisateur-details',
  templateUrl: './utilisateur-details.component.html',
  styleUrls: ['./utilisateur-details.component.css']
})
export class UtilisateurDetailsComponent  extends BaseComponent implements OnInit {

  constructor(
    public service: UserService,
    private formBuilder: FormBuilder,
    private routeObserver: ActivatedRoute
  ) {
    super(service, 'utilisateur', '', routeObserver);
    this.canInitData = false;
    this.canSubscribeToData = false;
    this.canGetBySlug = true;
    // free cache
    this.service.single = null;

  }

  ngOnInit() {
    super.ngOnInit();
  }

  /** État du compte (Actif, Inactif, Suspendu…), quand le membre en a un. */
  get badges(): SummaryBadge[] {
    const state: string = this.service.single?.compte?.etat?.name;

    return state ? [{ text: state, tone: state === 'Actif' ? 'ok' : 'warn' }] : [];
  }

}


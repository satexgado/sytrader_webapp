import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';
import { AccountService } from 'src/app/services/account/account.service';
import { SearchService } from 'src/app/services/base/search.service';
import { GLOSSARY, ROLE_GUIDES, RoleGuide, SCREEN_HELP, STATUS_WORDS } from 'src/app/services/shared/help-content';
import { TourService } from 'src/app/services/shared/tour.service';

/** Écrans ouverts au personnel (validateur, émetteur) ; l'administrateur les a tous. */
const STAFF_SCREENS = ['/', '/sales/create', '/sales/edit', '/sales/order', '/sales/order/details', '/sales/customer',
  '/stock/product', '/stock/product/details', '/account/profile'];

/**
 * Page « Aide » : le guide du rôle connecté d'abord (l'administrateur voit aussi ceux des autres rôles), les états des
 * commandes, le lexique et l'aide de chaque écran que le rôle peut ouvrir.
 */
@Component({
  selector: 'app-help',
  templateUrl: './help.component.html',
})
export class HelpComponent implements OnInit, OnDestroy {
  guides: RoleGuide[] = [];
  readonly statuses = STATUS_WORDS;
  readonly glossary = GLOSSARY;
  screens = SCREEN_HELP;
  keyword = '';
  private subscription: Subscription;

  constructor(public tour: TourService, private accountService: AccountService, private searchService: SearchService) { }

  ngOnInit(): void {
    this.searchService.show = false;
    this.subscription = this.accountService.profile.subscribe((profile: any) => {
      const role = Number(profile?.user_type_id);
      const own = ROLE_GUIDES.filter((guide) => guide.role === role);
      // L'administrateur voit aussi comment travaillent ses validateurs et ses émetteurs.
      this.guides = role === 1 ? own.concat(ROLE_GUIDES.filter((guide) => guide.role !== 1)) : own;
      this.screens = SCREEN_HELP.filter((screen) => screen.path !== '/aide' && (role === 1 || STAFF_SCREENS.indexOf(screen.path) > -1));
    });
  }

  ngOnDestroy(): void {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }

  /** Va à une partie de la page sans changer l'adresse. */
  jump(id: string): void {
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ block: 'start' });
      target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    }
  }

  /** Mots du lexique qui contiennent la recherche, sans tenir compte des accents ni des majuscules. */
  get terms(): { term: string; text: string }[] {
    const wanted = this.plain(this.keyword.trim());

    return wanted ? this.glossary.filter((item) => this.plain(item.term + ' ' + item.text).indexOf(wanted) > -1) : this.glossary;
  }

  private plain(text: string): string {
    return text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  }
}

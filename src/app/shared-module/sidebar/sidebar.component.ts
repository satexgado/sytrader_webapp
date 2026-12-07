import { Component, ElementRef, HostListener, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { AccountService } from 'src/app/services/account/account.service';
import { MenuStateService } from 'src/app/services/shared/menu-state.service';

interface MenuLink {
  name: string;
  link: string;
}

interface MenuItem {
  name?: string;
  icon?: string;
  link?: string;
  children?: MenuLink[];
  /** Titre de section affiché au-dessus des entrées suivantes. */
  section?: string;
}

@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.css'],
})
export class SidebarComponent implements OnInit, OnDestroy {
  PROFILE: any = null;
  MENU: MenuItem[] = [];
  /** Nom du groupe ouvert ; null tant que l'utilisateur n'a rien choisi (le groupe de la page courante s'ouvre seul). */
  opened: string | null = null;
  private profileSubscription: Subscription;

  /** Entrée dont le nom ou la liste est montré à côté de la bande d'icônes, et sa hauteur à l'écran. */
  flyout: MenuItem | null = null;
  flyoutTop = 0;
  private closing: any;
  /** Grand écran : en dessous, le menu coulissant du téléphone reste tel quel. */
  private wide = window.innerWidth >= 992;

  constructor(public accountService: AccountService, private router: Router, private menuState: MenuStateService,
    private host: ElementRef<HTMLElement>) { }

  /** Menu montré en bande d'icônes. */
  get strip(): boolean {
    return this.menuState.reduced && this.wide;
  }

  ngOnInit(): void {
    this.profileSubscription = this.accountService.profile.subscribe((data: any) => {
      this.PROFILE = data;
      this.menu();
    });
  }

  ngOnDestroy(): void {
    clearTimeout(this.closing);
    if (this.profileSubscription) {
      this.profileSubscription.unsubscribe();
    }
  }

  menu() {
    if (this.PROFILE?.user_type_id == 1) {
      this.MENU = [
        { name: 'Accueil', link: '/', icon: 'ti-home' },
        { name: 'Nouvelle vente', link: '/sales/create', icon: 'fas fa-cash-register' },
        {
          name: 'Commandes', icon: 'fas fa-shopping-cart', children: [
            { name: 'Nouvelles', link: '/sales/order' },
            { name: 'En attente', link: '/sales/pending' },
            { name: 'Annulées', link: '/sales/canceled' },
            { name: 'Journal', link: '/sales/history' },
          ]
        },
        {
          name: 'Clients et dettes', icon: 'fa fa-users', children: [
            { name: 'Clients', link: '/sales/customer' },
            { name: 'Dettes', link: '/sales/debt' },
          ]
        },
        { section: 'Stock' },
        {
          name: 'Articles', icon: 'fa fa-store', children: [
            { name: 'Liste des articles', link: '/stock/product' },
            { name: 'Inventaires', link: '/stock/inventory' },
            { name: 'Articles masqués', link: '/stock/masquer' },
          ]
        },
        {
          name: 'Entrées et sorties', icon: 'fas fa-warehouse', children: [
            { name: 'Entrées', link: '/stock/entrance' },
            { name: 'Sorties', link: '/stock/movement' },
          ]
        },
        { name: 'Fournisseurs', link: '/stock/supplier', icon: 'fas fa-truck' },
        { section: 'Gestion' },
        {
          name: 'Finances', icon: 'fas fa-donate', children: [
            { name: 'Décaissements', link: '/finance/expense' },
            { name: 'Trésorerie', link: '/finance/cashflow' },
          ]
        },
        { name: 'Tableaux de bord', link: '/dashboard', icon: 'ti-bar-chart' },
        { name: 'Planification', link: '/planning', icon: 'fas fa-bullseye' },
        { name: 'Utilisateurs', link: '/utilisateur', icon: 'ti-user' },
        {
          name: 'Réglages', icon: 'ti-settings', children: [
            { name: 'Devises', link: '/config/currency' },
            { name: 'Catégories', link: '/config/category' },
            { name: 'Pays', link: '/config/country' },
            { name: 'Villes', link: '/config/city' },
            { name: 'Magasins', link: '/config/shop' },
            { name: 'Dépenses', link: '/config/expense-type' },
          ]
        },
      ];
    } else if (this.PROFILE?.user_type_id == 2 || this.PROFILE?.user_type_id == 3) {
      this.MENU = [
        { name: 'Accueil', link: '/', icon: 'ti-home' },
        { name: 'Nouvelle vente', link: '/sales/create', icon: 'fas fa-cash-register' },
        { name: 'Commandes', link: '/sales/order', icon: 'fas fa-shopping-cart' },
        { name: 'Clients', link: '/sales/customer', icon: 'fa fa-users' },
        { name: 'Articles', link: '/stock/product', icon: 'fa fa-store' },
        { name: 'Mon compte', link: '/account/profile', icon: 'ti-user' },
      ];
    }
  }

  /** La page courante est-elle dans ce groupe (sous-pages et recherches comprises) ? */
  isCurrent(item: MenuItem): boolean {
    const path = this.router.url.split('?')[0];

    return (item.children || []).some((child) => path === child.link || path.startsWith(child.link + '/'));
  }

  /** Montre le nom (ou les sous-pages) d'une entrée à côté de son icône. */
  showFlyout(item: MenuItem, entry: HTMLElement): void {
    if (!this.strip) {
      return;
    }
    clearTimeout(this.closing);
    this.flyout = item;
    // La liste reste entière à l'écran, même pour la dernière entrée.
    const height = item.children ? 52 + item.children.length * 40 : 40;
    this.flyoutTop = Math.max(8, Math.min(entry.getBoundingClientRect().top, window.innerHeight - height - 8));
  }

  /** La souris quitte l'entrée : un court délai laisse le temps de rejoindre la liste. */
  leaveFlyout(): void {
    clearTimeout(this.closing);
    this.closing = setTimeout(() => this.closeFlyout(), 200);
  }

  keepFlyout(): void {
    clearTimeout(this.closing);
  }

  /** Le clavier sort de l'entrée et de sa liste. */
  blurFlyout(event: FocusEvent, entry: HTMLElement): void {
    if (!entry.contains(event.relatedTarget as Node)) {
      this.closeFlyout();
    }
  }

  @HostListener('document:keydown.escape')
  closeFlyout(): void {
    clearTimeout(this.closing);
    this.flyout = null;
  }

  @HostListener('document:click', ['$event.target'])
  onClickOutside(target: Node): void {
    if (this.flyout && !this.host.nativeElement.contains(target)) {
      this.closeFlyout();
    }
  }

  @HostListener('window:resize')
  onResize(): void {
    this.wide = window.innerWidth >= 992;
    this.closeFlyout();
  }

  /** Un groupe : sa liste dans le menu, ou à côté de la bande d'icônes. */
  press(item: MenuItem, entry: HTMLElement): void {
    if (this.strip) {
      this.showFlyout(item, entry);
    } else {
      this.toggle(item);
    }
  }

  isOpen(item: MenuItem): boolean {
    return this.opened === null ? this.isCurrent(item) : this.opened === item.name;
  }

  toggle(item: MenuItem): void {
    this.opened = this.isOpen(item) ? '' : item.name;
  }

  /** Après un choix : le menu du téléphone et la liste à côté des icônes se referment. */
  close(): void {
    this.closeFlyout();
    const wrapper = document.getElementById('main-wrapper');
    if (wrapper) {
      wrapper.classList.remove('menu-toggle');
    }
    document.querySelectorAll('.hamburger').forEach((element) => element.classList.remove('is-active'));
  }
}

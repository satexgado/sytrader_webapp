import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { AccountService } from 'src/app/services/account/account.service';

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

  constructor(public accountService: AccountService, private router: Router) { }

  ngOnInit(): void {
    this.profileSubscription = this.accountService.profile.subscribe((data: any) => {
      this.PROFILE = data;
      this.menu();
    });
  }

  ngOnDestroy(): void {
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
        {
          name: 'Tableaux de bord', icon: 'ti-bar-chart', children: [
            { name: 'Ventes', link: '/dashboard/sales' },
            { name: 'Finances', link: '/dashboard/finance' },
            { name: 'Dépenses', link: '/dashboard/expense' },
            { name: 'Stock', link: '/dashboard/stock' },
          ]
        },
        { name: 'Statistiques (test)', link: '/statistiques', icon: 'fas fa-chart-pie' },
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

  isOpen(item: MenuItem): boolean {
    return this.opened === null ? this.isCurrent(item) : this.opened === item.name;
  }

  toggle(item: MenuItem): void {
    this.opened = this.isOpen(item) ? '' : item.name;
  }

  /** Sur téléphone, le menu se referme après un choix. */
  close(): void {
    const wrapper = document.getElementById('main-wrapper');
    if (wrapper) {
      wrapper.classList.remove('menu-toggle');
    }
    document.querySelectorAll('.hamburger').forEach((element) => element.classList.remove('is-active'));
  }
}

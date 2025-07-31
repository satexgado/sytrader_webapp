import { Component, OnInit, AfterViewInit } from '@angular/core';
import { AccountService } from 'src/app/services/account/account.service';
import { FormBuilder, FormGroup, Validators, Form } from '@angular/forms';
import * as system from '../../helpers/app.info';

declare var $: any;
declare var PerfectScrollbar: any;
declare var jQuery: any;

@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.css'],
})
export class SidebarComponent implements OnInit {
  PROFILE: any = null;
  APP_INFO: any = system.AppInfo;
  MENU: any[] = [];
  keyword: any;

  constructor(public accountService: AccountService) { }

  ngOnInit(): void {
    this.js();
    this.accountService.profile.subscribe((data: any) => {
      this.PROFILE = data;
      // new PerfectScrollbar('.deznav-scroll');
      this.menu();
    });
  }

  menu() {
    if (this.PROFILE?.user_type_id == 1) {
      this.MENU = [
        {
          name: 'Stock',
          link: '/stock',
          icon: 'fas fa-warehouse',
          hasDropdownMenu: true,
          dropdownMenus: [
            { name: 'Fournisseurs', link: '/stock/supplier' },
            { name: 'Articles', link: '/stock/product' },
            { name: 'Entrées', link: '/stock/entrance' },
            { name: 'Sorties', link: '/stock/movement' },
            { name: 'Inventaires', link: '/stock/inventory' },
            { name: 'Masquer', link: '/stock/masquer' }
          ]
        },
        { name: 'Facturation', link: '/sales/create', icon: 'fas fa-cash-register' },
        {
          name: 'Ventes',
          link: '/sales',
          icon: 'fas fa-hand-holding-usd',
          hasDropdownMenu: true,
          dropdownMenus: [
            { name: 'Clients', link: '/sales/customer' },
            { name: 'Commandes', link: '/sales/order' },
            { name: 'Dettes', link: '/sales/debt' },
            { name: 'Annulées', link: '/sales/canceled' },
            { name: 'En Attente', link: '/sales/pending' },
            { name: 'Journal', link: '/sales/history' },
          ]
        },
        {
          name: 'Finances',
          link: '/finance',
          icon: 'fas fa-donate',
          hasDropdownMenu: true,
          dropdownMenus: [
            { name: 'Decaissements', link: '/finance/expense' },
            { name: 'Trésorerie', link: '/finance/cashflow' },
          ]
        },
        { name: 'Utilisateurs', link: '/utilisateur', icon: 'ti-user' },
        {
          name: 'Réglages',
          link: '/ci',
          icon: 'ti-settings',
          hasDropdownMenu: true,
          dropdownMenus: [
            { name: 'Devises', link: '/config/currency' },
            { name: 'Catégories', link: '/config/category' },
            { name: 'Pays', link: '/config/country' },
            { name: 'Villes', link: '/config/city' },
            { name: 'Magazins', link: '/config/shop' },
            { name: 'Dépenses', link: '/config/expense-type' }
          ]
        },
        {
          name: 'Fichiers Excel',
          link: '/ci',
          icon: 'far fa-file-excel',
          hasDropdownMenu: true,
          dropdownMenus: [
            { name: 'Ajout articles', link: 'https://app.sytrader.net/assets/import_article.xlsx', use_html_link: true },
            { name: 'Dette client', link: 'https://app.sytrader.net/assets/dette_client.xlsx', use_html_link: true },
            { name: 'MAJ prix', link: 'https://app.sytrader.net/assets/maj_prix.xlsx', use_html_link: true },
            { name: 'MAJ stock', link: 'https://app.sytrader.net/assets/maj_stock.xlsx', use_html_link: true },
            { name: 'Sortie de stock', link: 'https://app.sytrader.net/assets/sortie_stock.xlsx', use_html_link: true }
          ]
        },
        {
          name: 'Dashboard',
          link: '/dashboard',
          icon: 'ti-bar-chart',
          hasDropdownMenu: true,
          dropdownMenus: [
            { name: 'Ventes', link: '/dashboard/sales' },
            { name: 'Finance', link: '/dashboard/finance' },
            { name: 'Dépenses', link: '/dashboard/expense' },
            { name: 'Stock', link: '/dashboard/stock' }
          ]
        },
      ];
    }
    else if (this.PROFILE?.user_type_id == 2  || this.PROFILE?.user_type_id == 3) {
      this.MENU = [
        { name: 'Articles', link: '/stock/product', icon: 'fa fa-store' },
        { name: 'Clients', link: '/sales/customer', icon: 'fa fa-users' },
        { name: 'Facturation', link: '/sales/create', icon: 'fas fa-cash-register' },
        { name: 'Bons de commande', link: '/sales/order', icon: 'fas fa-shopping-cart' },
        { name: 'Mon Compte', link: '/account/profile', icon: 'ti-user' },
      ];
    }
  }

  private js() {
    //manage left sidebar scrollbar
    jQuery('.deznav-scroll').each(function () {
      var e = jQuery(this).attr('id');
      new PerfectScrollbar('#' + e, {
        wheelSpeed: 2,
        wheelPropagation: !0,
        minScrollbarLength: 80,
      });
    });

    // manage submenu
    jQuery('#menu').length > 0 && $('#menu').metisMenu(),
      jQuery('.metismenu > .mm-active ').each(function () {
        !(jQuery(this).children('ul').length > 0) &&
          jQuery(this).addClass('active-no-child');
      });
  }
}

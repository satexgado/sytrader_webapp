import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'app-admin-menu',
  templateUrl: './admin-menu.component.html',
  styleUrls: ['./admin-menu.component.css'],
})
export class AdminMenuComponent implements OnInit {
  @Input() hiddenItem: string;
  @Input() active: number;
  @Input() from: string;
  @Input() captureClick: boolean;

  SOURCE = [];
  constructor() { }

  ngOnInit(): void {
    // LOAD MENU
    this.SOURCE = this.menu(this.from);
    // ONLY WHEN FILTER WORKS INSIDE SAME COMPONENT
    if (this.captureClick) {
      let index = JSON.parse(
        localStorage.getItem('lastFilteredArrayItemPosition')
      );
      index <= this.SOURCE.length - 1 ? this.active = index : this.active = 0;
    }


  }

  private menu(module: string): any[] {
    let menu = [];
    switch (module) {
      case 'utilisateur':
        menu = [
          { name: 'Toutes les utilisateurs', link: '/utilisateur', icon: 'ti-user' },
          { name: 'Admin', link: '/utilisateur/search/admin', icon: 'ti-user' },
          { name: 'validateur', link: '/utilisateur/search/Validateur', icon: 'ti-user' },
          { name: 'Emetteur', link: '/utilisateur/search/Emetteur', icon: 'ti-user' }
        ];
        break;

      default:
        break;
    }
    return menu;
  }

  setActiveMenu(index: number) {
    localStorage.setItem(
      'lastFilteredArrayItemPosition',
      JSON.stringify(index)
    );
    this.active = index;
  }
}

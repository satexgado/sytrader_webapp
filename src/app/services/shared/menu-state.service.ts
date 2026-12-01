import { Injectable } from '@angular/core';

const KEY = 'menu-reduced';

/**
 * Menu latéral réduit à une bande d'icônes (grand écran seulement : les styles l'ignorent en dessous de 992 px). Le
 * choix est mémorisé sur l'appareil ; la page est marquée body[data-menu="reduced"].
 */
@Injectable({
  providedIn: 'root',
})
export class MenuStateService {
  reduced: boolean = this.read();

  constructor() {
    this.mark();
  }

  toggle(): void {
    this.reduced = !this.reduced;
    this.mark();
    try {
      localStorage.setItem(KEY, this.reduced ? '1' : '0');
    } catch (error) {
      // Stockage indisponible : le choix vaut pour cette visite.
    }
  }

  private mark(): void {
    if (this.reduced) {
      document.body.setAttribute('data-menu', 'reduced');
    } else {
      document.body.removeAttribute('data-menu');
    }
  }

  private read(): boolean {
    try {
      return localStorage.getItem(KEY) === '1';
    } catch (error) {
      return false;
    }
  }
}

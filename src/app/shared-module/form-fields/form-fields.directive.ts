import { AfterViewInit, Directive, ElementRef, Input, NgZone, OnChanges, OnDestroy } from '@angular/core';
import { AbstractControl, FormControl, FormGroup } from '@angular/forms';
import { Subscription } from 'rxjs';

let nextId = 0;

/**
 * Formulaires : relie chaque intitulé à son champ, signale les champs obligatoires d'après les règles de validation
 * déjà définies et repère la ligne des boutons d'envoi. Aucune règle ni valeur n'est modifiée.
 * Un texte d'aide (.bk-help) posé dans le groupe d'un champ lui est relié (aria-describedby).
 * L'attribut data-required-hint signale un champ que l'écran présentait déjà comme obligatoire.
 */
@Directive({
  selector: 'form[formGroup]',
})
export class FormFieldsDirective implements AfterViewInit, OnChanges, OnDestroy {
  @Input() formGroup: FormGroup;
  private observer: MutationObserver;
  private changes: Subscription;
  private timer: any;

  constructor(private host: ElementRef<HTMLFormElement>, private zone: NgZone) { }

  ngOnChanges(): void {
    if (this.changes) {
      this.changes.unsubscribe();
    }
    // Les règles peuvent changer selon un choix (champ ajouté, validation ajoutée).
    this.changes = this.formGroup ? this.formGroup.statusChanges.subscribe(() => this.schedule()) : null;
    this.schedule();
  }

  ngAfterViewInit(): void {
    // Hors d'Angular, pour ne pas relancer de rafraîchissement à chaque changement du formulaire.
    this.zone.runOutsideAngular(() => {
      this.observer = new MutationObserver(() => this.schedule());
      this.observer.observe(this.host.nativeElement, { childList: true, subtree: true });
    });
    this.schedule();
  }

  ngOnDestroy(): void {
    clearTimeout(this.timer);
    if (this.observer) {
      this.observer.disconnect();
    }
    if (this.changes) {
      this.changes.unsubscribe();
    }
  }

  private schedule(): void {
    clearTimeout(this.timer);
    this.zone.runOutsideAngular(() => this.timer = setTimeout(() => this.decorate()));
  }

  private decorate(): void {
    const form = this.host.nativeElement;
    const required = new Map<Element, boolean>();

    form.querySelectorAll('input, select, textarea, ng-multiselect-dropdown').forEach((field: any) => {
      if (['hidden', 'checkbox', 'radio', 'submit', 'button'].indexOf(field.getAttribute('type')) > -1
        || field.parentElement.closest('ng-multiselect-dropdown')) {
        return;
      }
      const name = field.getAttribute('formcontrolname');
      const control = name && this.formGroup ? this.formGroup.get(name) : null;
      // Un champ en lecture seule n'est pas à remplir.
      const mandatory = !field.disabled
        && (field.hasAttribute('data-required-hint') || (!!control && !control.disabled && this.isRequired(control)));
      if (mandatory) {
        field.setAttribute('aria-required', 'true');
      } else {
        field.removeAttribute('aria-required');
      }
      this.describe(field);
      const label = this.labelFor(field);
      if (label) {
        required.set(label, required.get(label) || mandatory);
        this.link(label, field);
      }
    });

    let any = false;
    required.forEach((mandatory, label) => {
      label.classList.toggle('bk-required', mandatory);
      any = any || mandatory;
    });
    form.classList.toggle('bk-has-required', any);
    this.markActions(form);
  }

  /** Texte d'aide du champ (.bk-help dans son groupe) : lu avec le champ par les lecteurs d'écran. */
  private describe(field: HTMLElement): void {
    const group = field.closest('.form-group');
    const help = group ? group.querySelector('.bk-help') as HTMLElement : null;
    if (!help) {
      return;
    }
    help.id = help.id || 'bk-help-' + (++nextId);
    const ids = (field.getAttribute('aria-describedby') || '').split(' ').filter((id) => id);
    if (ids.indexOf(help.id) < 0) {
      field.setAttribute('aria-describedby', ids.concat(help.id).join(' '));
    }
  }

  private isRequired(control: AbstractControl): boolean {
    try {
      const errors = control.validator && control.validator(new FormControl(null));

      return !!errors && !!errors.required;
    } catch (error) {
      return false;
    }
  }

  private labelFor(field: HTMLElement): HTMLLabelElement | null {
    const form = this.host.nativeElement;
    if (field.id) {
      const own = Array.from(form.querySelectorAll('label')).find((label) => label.htmlFor === field.id);
      if (own) {
        return own;
      }
    }
    // Le plus petit bloc autour du champ qui ne contient qu'un intitulé, sans sortir de son groupe.
    const limit = field.closest('.form-group') || field.parentElement.parentElement;
    for (let box = field.parentElement; box && box !== form; box = box.parentElement) {
      const labels = box.querySelectorAll('label');
      if (labels.length) {
        return labels.length === 1 ? labels[0] : null;
      }
      if (box === limit) {
        break;
      }
    }

    return null;
  }

  private link(label: HTMLLabelElement, field: HTMLElement): void {
    if (field.getAttribute('aria-label')) {
      return;
    }
    if (field.tagName === 'NG-MULTISELECT-DROPDOWN') {
      label.id = label.id || 'bk-label-' + (++nextId);
      field.setAttribute('aria-labelledby', label.id);

      return;
    }
    // Deux formulaires peuvent porter les mêmes identifiants : chaque champ doit avoir le sien.
    if (!field.id || document.getElementById(field.id) !== field) {
      field.id = 'bk-field-' + (++nextId);
    }
    const linked: any = (label as any).control;
    if (linked === field) {
      return;
    }
    if (linked && this.host.nativeElement.contains(linked)) {
      // Un intitulé pour deux champs (même prix en deux devises, un seul visible).
      label.id = label.id || 'bk-label-' + (++nextId);
      field.setAttribute('aria-labelledby', label.id);
    } else {
      label.htmlFor = field.id;
    }
  }

  /** La ligne des boutons d'envoi reste visible en bas des fenêtres longues. */
  private markActions(form: HTMLFormElement): void {
    form.querySelectorAll('button[type="submit"]').forEach((button) => {
      let box: HTMLElement = button.parentElement;
      if (!box || box === form) {
        return;
      }
      while (box.parentElement !== form && !box.parentElement.querySelector('input, select, textarea')) {
        box = box.parentElement;
      }
      if (!box.querySelector('input, select, textarea')) {
        box.classList.add('bk-form-actions');
      }
    });
  }
}

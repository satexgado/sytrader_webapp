import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { SnotifyService } from 'ng-snotify';
import { TranslateService } from '@ngx-translate/core';
import { Subject, Observable } from 'rxjs';
import { AppInjector } from './injector';
import { Title } from '@angular/platform-browser';
import { environment } from '../../../environments/environment';
import * as serverInfo from './server';
import * as system from '../../helpers/app.info';
import { Router } from '@angular/router';

declare var jquery: any;
declare var $: any;
declare var jqueryfademenu;

@Injectable({
  providedIn: 'root',
})
export class ConfigService {
  private http: HttpClient;
  private snotify: SnotifyService;
  private translate: TranslateService;
  public APP_INFO: any = system.AppInfo;
  private PAYDUNIA_CONFIG: any;
  private router: Router;
  private mode: string;
  private baseUrl: string;
  private domaineUrl: string;
  private serverFilePath: string;

  //tell if data were already initialized
  private tokenAlreadyInitialized = true;
  private loading = false;

  private token = null;

  private alreadyTranslated = false;

  private showFooter = true;
  showFooterSubject = new Subject<boolean>();
  menuInitialized = false;
  private titleService: Title;

  constructor() {
    const injector = AppInjector.getInjector();
    this.http = injector.get(HttpClient);
    this.router = injector.get(Router);
    this.snotify = injector.get(SnotifyService);
    this.translate = injector.get(TranslateService);
    this.titleService = injector.get(Title);
    this.mode = environment.production ? 'prod' : 'dev';
    this.baseUrl = serverInfo.Server[this.mode].baseUrl;
    this.domaineUrl = serverInfo.Server[this.mode].domaineUrl;
    this.serverFilePath = serverInfo.Server[this.mode].serverFilePath;
    this.PAYDUNIA_CONFIG = serverInfo.Server[this.mode].paydunia;
    this.getApiToken();
  }

  getBaseUrl(): string {
    return this.baseUrl;
  }

  getDomaine(): string {
    return this.domaineUrl;
  }

  getSiteUrl(): string {
    return serverInfo.Server[this.mode].frontUrl;
  }

  public getApiToken() {
    if (localStorage.getItem('token')) {
      this.token = JSON.parse(localStorage.getItem('token'));
    }
  }

  private getHttpOptions(): {} {
    if (this.token) {
      return {
        headers: new HttpHeaders({
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
          Accept: 'application/json',
          Authorization: 'Bearer ' + this.token,
        }),
      };
    } else {
      return {
        headers: new HttpHeaders({
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
          Accept: 'application/json',
        }),
      };
    }
  }

  /*************
   * HTTP METHODS
   **************/
  post(hote: string, param: {} = {}) {
    const url = this.baseUrl + hote;
    return this.http.post(url, param, this.getHttpOptions());
  }

  put(hote: string, param: {} = {}) {
    const url = this.baseUrl + hote;
    return this.http.put(url, param, this.getHttpOptions());
  }

  delete(hote: string) {
    const url = this.baseUrl + hote;
    return this.http.delete(url, this.getHttpOptions());
  }

  get(hote: string) {
    let url = this.baseUrl + hote;
    return this.http.get(url, this.getHttpOptions());
  }

  postFile(hote: string, formdata) {
    const url = this.baseUrl + hote;
    // Jeton obligatoire ; pas de Content-Type : le navigateur fixe lui-même la limite « multipart ».
    const headers = { Accept: 'application/json' };
    if (this.token) {
      headers['Authorization'] = 'Bearer ' + this.token;
    }
    return this.http.post(url, formdata, { headers: new HttpHeaders(headers) });
  }

  //create notification
  create_notification(
    type = 'info',
    message: string,
    hide = false,
    timeout = 2000
  ) {
    if (hide) {
      this.snotify.clear();
    }

    this.snotify[type](message, {
      timeout: ConfigService.duration(type, timeout),
      showProgressBar: false,
      closeOnClick: true,
      pauseOnHover: true,
    });
  }
  /** Une erreur reste affichée au moins 6 secondes : le temps de la lire et de savoir quoi faire. */
  static duration(type: string, timeout: number): number {
    return type === 'error' || type === 'warning' ? Math.max(timeout || 0, 6000) : timeout;
  }

  /**
   * Échec d'une requête : dit la cause quand on la connaît (pas de réseau, saisie refusée avec le message du serveur,
   * droit refusé, donnée encore utilisée ailleurs, élément introuvable), sinon le message `fallback`.
   */
  notifyError(error: any, fallback = 'serverError', clear = true) {
    const status = error?.status;
    const body = error?.error || {};
    if (status === 422 && body.errors) {
      const first: any = Object.values(body.errors)[0];
      const text = Array.isArray(first) ? first[0] : first;
      if (text) {
        return this.notification('error', String(text), clear);
      }
    }
    const known = (key: any) => typeof key === 'string' && /^[a-zA-Z]+$/.test(key) && this.translate.instant(key) !== key;
    let key = fallback;
    if (status === 0) {
      key = 'networkError';
    } else if (known(body.message)) {
      key = body.message;
    } else if (status === 403) {
      key = 'forbidden';
    } else if (status === 409) {
      key = 'linkedData';
    } else if (status === 404) {
      key = 'noDataWasFound';
    }
    this.notify('error', key, clear);
  }

  //create notifiaction depending of translate file
  notify(type = 'info', key: string, clear = false, timeout = 2000) {
    if (clear) {
      this.snotify.clear();
    }

    this.translate.get(key).subscribe((message) => {
      this.snotify[type](message, {
        timeout: ConfigService.duration(type, timeout),
        showProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
      });
    });
  }

  //create notification
  notification(type: string, message: string, clear = false, timeout = 2000) {
    if (clear) {
      this.snotify.clear();
    }
    this.snotify[type](message, {
      timeout: ConfigService.duration(type, timeout),
      showProgressBar: false,
      closeOnClick: true,
      pauseOnHover: true,
    });
  }

  // hide oldest notification
  hide_notification() {
    this.snotify.clear();
  }

  // translate an element
  getTranslation(key: string): Observable<any> {
    return this.translate.get(key);
  }

  isLoading(): boolean {
    return this.loading;
  }

  setLoading(state: boolean) {
    this.loading = state;
  }

  // PRINT MESSAGE TO CONSOLE
  console() {
    console.clear();
    this.getTranslation('KONSOLE').subscribe((translation) => {
      console.log('%c' + translation, 'color: red; font-size: x-large');
    });

    this.getTranslation('KonsoleDescription').subscribe((translation) => {
      console.log('%c' + translation, 'color: black; font-size: 20px');
    });
  }

  // footer
  emitFooter() {
    return this.showFooterSubject.next(this.showFooter);
  }

  toggleFooter(state: boolean) {
    this.showFooter = state;
    this.emitFooter();
  }

  setPageTitle(newTitle: string) {
    this.titleService.setTitle(newTitle + ' | ' + this.APP_INFO.name);
  }

  slugify(string): string {
    const a =
      'àáâäæãåāăąçćčđďèéêëēėęěğǵḧîïíīįìłḿñńǹňôöòóœøōõőṕŕřßśšşșťțûüùúūǘůűųẃẍÿýžźż·/_,:;';

    const b =
      'aaaaaaaaaacccddeeeeeeeegghiiiiiilmnnnnoooooooooprrsssssttuuuuuuuuuwxyyzzz------';

    const p = new RegExp(a.split('').join('|'), 'g');

    return string
      .toString()
      .toLowerCase()

      .replace(/\s+/g, '-') // Replace spaces with -

      .replace(p, (c) => b.charAt(a.indexOf(c))) // Replace special characters

      .replace(/&/g, '-and-') // Replace & with 'and'

      .replace(/[^\w\-]+/g, '') // Remove all non-word characters

      .replace(/\-\-+/g, '-') // Replace multiple - with single -

      .replace(/^-+/, '') // Trim - from start of text

      .replace(/-+$/, ''); // Trim - from end of text
  }

  public goTo(url: string) {
    this.router.navigate([url]);
  }

  //FILE PATH
  getApiFileLocation(): string {
    return this.serverFilePath;
  }

  public get PAYDUNIA(): any {
    return this.PAYDUNIA_CONFIG;
  }

  goBack(){
    history.back();
  }


}

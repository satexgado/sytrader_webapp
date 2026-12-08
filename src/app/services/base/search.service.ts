import { Injectable } from '@angular/core';
import { debounceTime } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { BaseService } from './base.service';

@Injectable({
  providedIn: 'root',
})
export class SearchService extends BaseService {
  private currentComponent: string;
  private canResetOriginData: boolean;
  keywordSubject = new Subject();
  searchSubject = new Subject();
  private isRequesting: boolean = false;
  public show = true;
  public keyword: string;

  public notification: any = 0;

  constructor() {
    super(' ');

    this.show = true;
    this.keywordSubject
      .pipe(debounceTime(800))
      .subscribe((keyword: string) => {
        //check if keyword has been correctly writed
        if (!/^ *$/.test(keyword) && keyword.length) {
          // this.requesting = true;
          this.keyword = keyword;
          this.emitSearch();
          this.canResetOriginData = true;
        }
        // triggers when keyword is deleted inside input, so we can reset origin data
        else if (this.canResetOriginData) {
          const reset = 'RESET-ORGIN-DATA';
          this.canResetOriginData = false;
          this.searchSubject.next(reset);
        }
      });
  }

  emitSearch(value?) {
    value ? (this.keyword = value) : null;
    this.searchSubject.next(this.keyword);
  }

  public get requesting(): boolean {
    return this.isRequesting;
  }

  public set requesting(value: boolean) {
    this.isRequesting = value;
  }

  public get activeComponent(): string {
    return this.currentComponent;
  }

  public set activeComponent(value: string) {
    this.currentComponent = value;
  }

  public get resetOriginData(): boolean {
    return this.canResetOriginData;
  }

  public set resetOriginData(value: boolean) {
    this.canResetOriginData = value;
  }

  /** Cloche de l'en-tête : commandes à valider que le compte voit (relue à chaque page). */
  set_notification() {
    this.get('order/count/new').subscribe(
      (res: any) => { this.notification = Number(res?.data) || 0; },
      () => { this.notification = 0; }
    );
  }
}

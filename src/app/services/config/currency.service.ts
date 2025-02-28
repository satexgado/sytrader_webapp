import { Injectable } from "@angular/core";
import { BaseService } from "../base/base.service";



@Injectable({
    providedIn: 'root'
})

export class CurrencyService extends BaseService {
    constructor() {
        super('currency');
    }

    getAllCashFlow($url = null) {
        this.setLoading(true);
    
          $url ? null : ($url = this.serverUrl + '/allcashflow');
          this.get($url).subscribe((res: any) => {
            if (res.data) {
              this.allData.next(res.data);
              this.setLoading(false);
    
            }
          });
      }

}
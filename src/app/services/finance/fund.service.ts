import { Injectable } from "@angular/core";
import { BaseService } from "../base/base.service";



@Injectable({
    providedIn: 'root'
})

export class FundService extends BaseService {

    constructor() {
        super('fund');
    }

    // get all the data without any pagination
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

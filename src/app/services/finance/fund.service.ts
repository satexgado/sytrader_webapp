import { Injectable } from "@angular/core";
import { BaseService } from "../base/base.service";



@Injectable({
    providedIn: 'root'
})

export class FundService extends BaseService {

    constructor() {
        super('fund');
    }

}

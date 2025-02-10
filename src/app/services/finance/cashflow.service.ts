import { Injectable } from "@angular/core";
import { BaseService } from "../base/base.service";



@Injectable({
    providedIn: 'root'
})

export class CashflowService extends BaseService {

    constructor() {
        super('cashflow');
    }

}

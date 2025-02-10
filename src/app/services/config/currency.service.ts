import { Injectable } from "@angular/core";
import { BaseService } from "../base/base.service";



@Injectable({
    providedIn: 'root'
})

export class CurrencyService extends BaseService {
    constructor() {
        super('currency');
    }

}
import { Injectable } from "@angular/core";
import { BaseService } from "../base/base.service";

@Injectable({
    providedIn: 'root'
})

export class DebtPaymentService extends BaseService {
    constructor() {
        super('debt-payment');
    }

}
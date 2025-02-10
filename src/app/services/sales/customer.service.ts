import { Injectable } from "@angular/core";
import { BaseService } from "../base/base.service";

@Injectable({
    providedIn: 'root'
})

export class CustomerService extends BaseService {
    constructor() {
        super('customer');
    }

}
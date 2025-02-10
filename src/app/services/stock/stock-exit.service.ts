import { Injectable } from "@angular/core";
import { BaseService } from "../base/base.service";

@Injectable({
    providedIn: 'root'
})

export class StockExitService extends BaseService {
    constructor() {
        super('stock-exit');
    }

}
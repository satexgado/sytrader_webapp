import { Injectable } from "@angular/core";
import { BaseService } from "../base/base.service";

@Injectable({
    providedIn: 'root'
})

export class InventoryService extends BaseService {
    constructor() {
        super('inventory');
    }

}
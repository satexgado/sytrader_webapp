import { Injectable } from "@angular/core";
import { BaseService } from "../base/base.service";

@Injectable({
    providedIn: 'root'
})

export class ProductService extends BaseService {
    constructor() {
        super('product');
    }

}
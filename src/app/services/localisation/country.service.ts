import { Injectable } from "@angular/core";
import { BaseService } from "../base/base.service";



@Injectable({
    providedIn: 'root'
})

export class CountryService extends BaseService {
    constructor() {
        super('country');
    }

}
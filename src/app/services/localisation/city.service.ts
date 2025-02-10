import { Injectable } from "@angular/core";
import { BaseService } from "../base/base.service";



@Injectable({
    providedIn: 'root'
})

export class CityService extends BaseService {

    constructor() {
        super('city');
    }



}

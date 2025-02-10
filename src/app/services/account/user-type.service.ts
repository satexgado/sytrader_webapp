import { Injectable } from "@angular/core";
import { BaseService } from "../base/base.service";



@Injectable({
    providedIn: 'root'
})

export class UserTypeService extends BaseService {

    constructor() {
        super('user-type');
    }



}

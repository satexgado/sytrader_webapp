import { Injectable } from "@angular/core";
import { BaseService } from "../base/base.service";



@Injectable({
    providedIn: 'root'
})

export class SettingService extends BaseService {
    constructor() {
        super('setting');
    }

}
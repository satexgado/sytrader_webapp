import { Injectable } from "@angular/core";
import { BaseService } from "../base/base.service";

@Injectable({
    providedIn: 'root'
})

export class EntranceService extends BaseService {
    constructor() {
        super('entrance');
    }

}
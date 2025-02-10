import { Injectable } from "@angular/core";
import { BaseService } from "../base/base.service";



@Injectable({
    providedIn: 'root'
})

export class MetadataService extends BaseService {

    constructor() {
        super('metadata');
    }

}

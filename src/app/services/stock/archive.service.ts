import { Injectable } from "@angular/core";
import { BaseService } from "../base/base.service";

@Injectable({
    providedIn: 'root'
})

export class ArchiveService extends BaseService {
    constructor() {
        super('archive/product');
    }

}
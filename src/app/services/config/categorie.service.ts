import { Injectable } from "@angular/core";
import { BaseService } from "../base/base.service";



@Injectable({
    providedIn: 'root'
})

export class CategorieService extends BaseService {
    constructor() {
        super('categorie');
    }

}
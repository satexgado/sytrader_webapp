import { Injectable } from "@angular/core";
import { BaseService } from "./base.service";



@Injectable({
    providedIn: 'root'
})

export class PersonneService extends BaseService {

    constructor() {
        super('personne');
    }



}

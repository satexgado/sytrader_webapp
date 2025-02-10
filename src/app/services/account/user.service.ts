import { Injectable } from "@angular/core";
import { BaseService } from "../base/base.service";


@Injectable({
    providedIn: 'root'
})

export class UserService extends BaseService {
    constructor() {
        super('personne');
    }

}

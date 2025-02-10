import { Injectable } from "@angular/core";
import { BaseService } from "../base/base.service";



@Injectable({
    providedIn: 'root'
})

export class ExpenseTypeService extends BaseService {
    constructor() {
        super('expense-category');
    }

}
import { Pipe, PipeTransform, Injectable } from '@angular/core';
import { PageService } from '../services/base/page.service';
import * as moment from 'moment';

Injectable()

@Pipe({
    name: 'isAuthorized'
})
export class IsAuthorizedPipe implements PipeTransform {
    constructor() {
    }

    transform(user_type_to_id_check: number, users_type_allowed: number[]): boolean {
        for (let i = 0; i < users_type_allowed.length; i++) {
            if (users_type_allowed[i] == user_type_to_id_check) return true;
        }
        return false;
    }

}

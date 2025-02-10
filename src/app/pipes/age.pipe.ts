import { Pipe, PipeTransform, Injectable } from '@angular/core';
import { PageService } from '../services/base/page.service';
import * as moment from 'moment';

Injectable()

@Pipe({
    name: 'age'
})
export class AgePipe implements PipeTransform {
    constructor(private pageService: PageService) {
    }

    transform(debut: string | Date, fin?: string | Date): String {
        let result = '0';
        let start = moment(debut);
        let end = fin ? moment(fin) : moment(new Date());
        const minute = end.diff(start, 'minutes');
        const heure = end.diff(start, 'hours');
        const jour = end.diff(start, 'days');
        const semaine = end.diff(start, 'weeks');
        const mois = end.diff(start, 'months');
        const annee = end.diff(start, 'years');

        if (minute > 0 && minute < 60) {
            result = minute + ' minutes';
        }
        if (heure > 0 && heure < 24) {
            result = heure + ' heures';
        }
        if (jour > 0 && jour <= 31) {
            result = jour + ' Jours';
        }
        if (semaine > 0 && semaine <= 4) {
            result = semaine + ' Semaines';
        }
        if (mois > 0 && mois < 12) {
            return result = mois + ' Mois';
        }
        if (annee) {
            result = annee + ' Ans';
        }
        // RETURN VALUE WITH UNIT (Ex: 11 H, 2 Jours, 3 MOis,.....)
        return result;
    }

}

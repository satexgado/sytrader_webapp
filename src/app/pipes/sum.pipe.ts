import { Pipe, PipeTransform, Injectable } from '@angular/core';

Injectable()

@Pipe({
    name: 'sum'
})
export class SumPipe implements PipeTransform {
    constructor() {
    }

    transform(numbre_1: any, number_2: any): number {
        let result: number = 0;
        if (isNaN(numbre_1) || numbre_1 == null) numbre_1 = 0;
        if (isNaN(number_2) || number_2 ==  null) number_2 = 0;
        result = parseInt(numbre_1) + parseInt(number_2);
        return result;
    }

}

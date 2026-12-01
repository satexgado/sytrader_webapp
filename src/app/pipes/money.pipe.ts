import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'money',
})
export class MoneyPipe implements PipeTransform {
  /** `digits` : nombre de décimales conservées (arrondi) ; sans lui, le nombre est écrit tel quel. */
  transform(amount: any, digits?: number): string {
    let result: any = 0;
    if (amount) {
      amount = parseFloat(amount);
      if (digits !== undefined && digits !== null) {
        const factor = Math.pow(10, digits);
        amount = Math.round(amount * factor) / factor;
      }
      // amount = Math.ceil( amount ); //remove float number
      result = amount.toString().split(' ');
      result[0] = result[0].replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
      result = result.join(' ');
    }
    return result;

  }
}

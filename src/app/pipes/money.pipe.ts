import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'money',
})
export class MoneyPipe implements PipeTransform {
  transform(amount: any): string {
    let result: any = 0;
    if (amount) {
      amount = parseFloat(amount);
      // amount = Math.ceil( amount ); //remove float number
      result = amount.toString().split(' ');
      result[0] = result[0].replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
      result = result.join(' ');
    }
    return result;

  }
}

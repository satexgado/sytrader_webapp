import { Pipe, PipeTransform, Injectable } from '@angular/core';

Injectable();

@Pipe({
  name: 'numberAbbr',
})
export class NumberAbbrPipe implements PipeTransform {
  transform(montant: number): String {
    let result = '';
    if (montant != null) {
      result = this.intToString(montant);
      return result;
    }
  }

  private intToString(value: any) {
    let suffixes: any = ['', 'k', 'm', 'b', 't'];
    let suffixNum: any = Math.floor(('' + value).length / 3);
    let shortValue: any = parseFloat(
      (suffixNum != 0 ? value / Math.pow(1000, suffixNum) : value).toPrecision(
        2
      )
    );
    if (shortValue % 1 != 0) {
      shortValue = shortValue.toFixed(1);
    }
    return shortValue + suffixes[suffixNum];
  }
}

import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'internationalPhoneNumber',
})
export class internationalPhoneNumberPipe implements PipeTransform {
  transform(phone: number, country: any): string {
    if (phone && country?.indicatif) {
      return '+' + country.indicatif + '' + phone;
    }
    return '';

  }
}

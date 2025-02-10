import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'color',
})
export class ColorPipe implements PipeTransform {
  transform(id: number, table: string): string {
    let result = '';
    if (table == 'ads') {
      switch (id) {
        case 8:
          result = 'text-warning';
          break;
        case 9:
          result = 'text-success';
          break;
        case 10:
          result = 'text-info';
          break;
        case 11:
          result = 'text-success';
          break;
        default:
          break;
      }
    } else if (table == 'reclamation') {
     
    }

    return result;
  }
}

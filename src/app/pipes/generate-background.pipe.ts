import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'generateBg',
})
export class GenerateBackgroundPipe implements PipeTransform {
  transform(index: number, chooseByPosition?: boolean): string {
    let colors = [
      'yellow-bg ',
      'bg-success',
      'orange-bg',
      'bg-info',
      'bg-danger',
      'blue-bg',
      'theme-bg',
      'blue-soft-bg',
    ];

    if (chooseByPosition) {
      return colors[index];
    }

    let randomNumber = this.rand(0, colors.length - 1);

    return colors[randomNumber];
  }

  private rand(min: number, max: number): number {
    let offset = min;
    let range = max - min + 1;

    let randomNumber = Math.floor(Math.random() * range) + offset;
    return randomNumber;
  }
}

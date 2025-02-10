import { Pipe, PipeTransform, Injectable } from '@angular/core';

Injectable()

@Pipe({
    name: 'unitPrice'
})
export class UnitPricePipe implements PipeTransform {
    constructor() {
    }

    transform(package_price: number, article_per_package: number): string {
        return (package_price/article_per_package).toFixed(2);
    }

}

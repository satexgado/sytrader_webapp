import { Pipe, PipeTransform, Injectable } from '@angular/core';

Injectable()

@Pipe({
    name: 'packageQuantity'
})
export class packageQuantityOnTotalProductPipe implements PipeTransform {
    constructor() {
    }

    transform(total_product: number, product_per_package: number): any {
        let result: number = 0; 
        result = total_product / product_per_package;
        return result.toFixed(2);
    }

}

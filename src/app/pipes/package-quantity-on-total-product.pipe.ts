import { Pipe, PipeTransform, Injectable } from '@angular/core';

Injectable()

@Pipe({
    name: 'packageQuantity'
})
export class packageQuantityOnTotalProductPipe implements PipeTransform {
    constructor() {
    }

    transform(total_product: number, product_per_package: number): any {
        // Des cartons entiers : une pièce de plus ne fait pas un demi-carton.
        return product_per_package > 0 ? Math.floor((total_product || 0) / product_per_package) : 0;
    }

}

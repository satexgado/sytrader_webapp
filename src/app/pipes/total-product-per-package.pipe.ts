import { Pipe, PipeTransform, Injectable } from '@angular/core';

Injectable()

@Pipe({
    name: 'totalProductPerPackage'
})
export class totalProductPerPackagePipe implements PipeTransform {
    constructor() {
    }

    transform(package_quantity: any, product_per_package: any): number {
        let result: number = 0;
        result = parseInt(package_quantity) * parseInt(product_per_package);
        return result;
    }

}

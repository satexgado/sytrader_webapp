import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
    name: 'abbrPackageName'
})

export class PackageNameAbbreviationPipe implements PipeTransform {

    transform(package_id: number): string {
        let package_name: string = '';
        switch (package_id) {
            case 10:
                package_name = 'pc';
                break;
            case 11:
                package_name = 'ct';
                break;
            case 12:
                package_name = 'dz';
                break;
            case 13:
                package_name = 'pq';
                break;
            case 22:
                package_name = '1/2 ct';
                break;

            default:
                break;
        }

        return package_name;
    }
}
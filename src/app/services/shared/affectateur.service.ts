import { Injectable } from "@angular/core";
import { BaseService } from "../base/base.service";

@Injectable({
    providedIn: 'root'
})

export class AffectateurService extends BaseService {

    private $_currentPage: number;


    constructor() {
        super('');
    }


    set currentPage(page: number) {
        this.$_currentPage = page;
    }

    get currentPage(): number {
        return this.$_currentPage;
    }

    getPaginationUrl(page: any): string {
        if (page) {
            return '?page=' + page
        }
        else {
            return '';
        }
    }


}

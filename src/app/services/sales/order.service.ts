import { Injectable } from "@angular/core";
import { BaseService } from "../base/base.service";

@Injectable({
    providedIn: 'root'
})

export class OrderService extends BaseService {

    private _PRINT_BLOCK: string = 'GLOBAL_BILL';
    private _ADVANCE_ITEM: any;
    private _PRINT_FORMAT: 'TICKET' | 'A4';
    private _WITH_PRICE: boolean = true;

    customer: any;
    cart: any[] = [];
    currency_name: any;
    quantities: any[];
    packagings_and_prices: any;
    total: number = 0;
    final_amount: number = 0;
    discount_amount: number = 0;
    has_paid: boolean = false;
    dropdownSettings: any = {};
    stock_errors: number = 0;

    constructor() {
        super('order');
    }

    clear() {
        this.customer = null;
        this.cart = [];
        this.currency_name = null;
        this.quantities = [];
        this.packagings_and_prices = null;
        this.total = 0;
        this.final_amount = 0;
        this.discount_amount = 0;
        this.has_paid = false;
        this.stock_errors = 0;
    }

    public get PRINT_BLOCK(): string {
        return this._PRINT_BLOCK;
    }
    public set PRINT_BLOCK(value: string) {
        this._PRINT_BLOCK = value;
    }

    public get ADVANCE_ITEM(): any {
        return this._ADVANCE_ITEM;
    }
    public set ADVANCE_ITEM(value: any) {
        this._ADVANCE_ITEM = value;
    }

    public get PRINT_FORMAT(): 'TICKET' | 'A4' {
        return this._PRINT_FORMAT;
    }
    public set PRINT_FORMAT(value: 'TICKET' | 'A4') {
        this._PRINT_FORMAT = value;
    }

    public get WITH_PRICE(): boolean {
        return this._WITH_PRICE;
    }

    public set WITH_PRICE(value: boolean) {
        this._WITH_PRICE = value;
    }

}
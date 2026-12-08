import { Injectable, OnInit } from "@angular/core";
import { BaseService } from "../base/base.service";
import { IDropdownSettings } from 'ng-multiselect-dropdown';
import { FileConfig } from "src/app/shared-module/file-manager/file.config";
import { ReplaySubject, Subject } from "rxjs";

declare var $: any;
declare var selectize: any;

@Injectable({
    providedIn: 'root'
})

export class UtilService extends BaseService {

    COUNTRIES: any[] = [];
    CITIES: any[] = [];
    USER_TYPES: any[] = [];
    GENDERS: any[] = [];
    CATEGORIES: any[] = [];
    CURRENCIES: any[] = [];
    DEFAULT_CURRENCY: any = {};
    SETTINGS: any[] = [];
    SUPPLIERS: any[] = [];
    PACKAGING_TYPES: any[] = [];
    PACKAGING_AND_PRICES: any[] = [];
    PRODUCTS: any[] = [];
    REASONS: any[] = [];
    SHOPS: any[] = [];
    CUSTOMERS: any[] = [];
    FUNDS_LIST: any[] = [];
    DROPDOWN_SETTINGS: IDropdownSettings = {};
    FILE_CONFIG: FileConfig;
    EXPENSE_TYPES: any[] = [];
    half_package_stock_question: any[] = [];

    //SUBJECTS
    /** Identifiant de la devise de la boutique, dès qu'il est connu (null si le chargement échoue). */
    defaultCurrency = new ReplaySubject<number>(1);
    afterGettingProductFromApiSubject = new Subject<any>();

    constructor() {
        super('');
        // SET MULTISELECT SETTING
        this.DROPDOWN_SETTINGS = {
            singleSelection: false,
            idField: 'id',
            textField: 'name',
            selectAllText: 'Sélectionner tout',
            unSelectAllText: 'Désélectionner tout',
            // itemsShowLimit: 3,
            allowSearchFilter: true,
            searchPlaceholderText: 'Rechercher',
            noDataAvailablePlaceholderText: 'Aucune donnée disponible',

        };

        // SET IMAGE UPLOAD SETTING
        this.FILE_CONFIG = {
            tableName: null,
            parent_id: null,
            type: 1,
            acceptedFiles: '.jpg,.jpeg,.png',
            canUploadFiles: true,
            validatorPaterns: '/image-jpg|jpeg|png|PNG/',
            canShowDiapo: false,
            canGetFiles: true,
            mediaTypeToGet: 1,
            canShowFiles: true,
            canDelete: true,
            maxFileToUpload: 1,
            maxFileSize: 5000000,
            height: 475,
            width: 700,
            col: 4,
        };

        this.getCountries();
        this.getGenders();
        this.getPackagingTypes();
        this.getPackagingAndPrice();
        this.getUserTypes();
        this.getCategories();
        this.getCurrencies();
        this.getDefaultCurrency();
        this.getSettings();
        this.getSuppliers();
        this.getProducts();
        this.getReasons();
        this.getShops();
        this.getCustomers();
        this.getExpenseTypes();
        this.getFundList();

        this.half_package_stock_question = [
            { name: 'Prendre dans l\'entrepôt', id: 1 },
            { name: 'Prendre dans le magazin', id: 0 },
        ];

    }

    // GETTING DATA FROM API
    getCountries() {
        this.get('country/all').subscribe((res: any) => (this.COUNTRIES = res?.data));
    }

    getCities(country_id: number) {
        this.get('city/by-country/' + country_id).subscribe((res: any) => (this.CITIES = res?.data));
    }

    getGenders() {
        this.get('metadata/by-table/gender').subscribe((res: any) => (this.GENDERS = res?.data));
    }

    getPackagingTypes() {
        this.get('metadata/by-table/packaging').subscribe((res: any) => (this.PACKAGING_TYPES = res?.data));
    }

    getPackagingAndPrice() {
        this.get('metadata/by-table/price_and_packaging').subscribe((res: any) => (this.PACKAGING_AND_PRICES = res?.data));
    }

    getUserTypes() {
        this.get('user-type/all').subscribe((res: any) => (this.USER_TYPES = res?.data));
    }

    getCategories() {
        this.get('categories/all').subscribe((res: any) => (this.CATEGORIES = res?.data));
    }

    getCurrencies() {
        this.get('currency/all').subscribe((res: any) => (this.CURRENCIES = res?.data));
    }

    async getCurrenciesAsync(): Promise<void> {
        try {
            const res:any = await this.get('currency/all').toPromise(); // Note: requires RxJS < 7
            this.CURRENCIES = res?.data;
            // Logic here will run *after* the data is set
        } catch (error) {
            console.error('Error fetching currencies', error);
        }
    }



    getDefaultCurrency() {
        this.get('currency/default').subscribe((res: any) => {
            this.DEFAULT_CURRENCY = res?.data;
            this.defaultCurrency.next(res?.data?.currency?.id || null);
        }, () => this.defaultCurrency.next(null));
    }

    getSettings() {
        this.get('setting').subscribe((res: any) => (this.SETTINGS = res?.data));
    }

    getSuppliers() {
        this.get('supplier/all').subscribe((res: any) => (this.SUPPLIERS = res?.data));
    }

    getProducts() {
        this.get('product/all').subscribe((res: any) => {
            this.PRODUCTS = res?.data;
            this.setLoading(true);
            this.afterGettingProductFromApiSubject.next(true);
        });
    }

    async getProductsAsync(): Promise<void> {
        try {
            const res:any = await this.get('product/all').toPromise(); // Note: requires RxJS < 7
            this.PRODUCTS = res?.data;
            this.setLoading(true);
            this.afterGettingProductFromApiSubject.next(true);
            // Logic here will run *after* the data is set
        } catch (error) {
            console.error('Error fetching currencies', error);
        }
    }


    getFundList() {
        this.get('fund/all').subscribe((res: any) => (this.FUNDS_LIST = res?.data));
    }

    getReasons() {
        this.get('metadata/by-table/reason').subscribe((res: any) => (this.REASONS = res?.data));
    }

    getShops() {
        this.get('company/all').subscribe((res: any) => (this.SHOPS = res?.data));
    }

    /**
     * Prix déjà payés par un client (dernier prix par article et conditionnement). « customer/all » ne les envoie plus :
     * la vente les demande quand le client est choisi.
     */
    loadPaidHistory(customer: any): Promise<void> {
        if (!customer?.id) {
            return Promise.resolve();
        }
        return this.get('customer/paid-history/' + customer.id).toPromise()
            .then((res: any) => { customer.product_paid_history = res?.data || []; })
            .catch(() => { customer.product_paid_history = []; });
    }

    getCustomers() {
        this.get('customer/all').subscribe((res: any) => {
            if (res?.data?.length) {
                let temp: any[] = [];
                res.data.forEach((item: any) => {
                    item.name = [item.first_name, item.name].filter(Boolean).join(' '); // prénom facultatif (client créé pendant la vente)
                    temp.push(item);
                });
                this.CUSTOMERS = temp;
            }
        })
    }

     async getCustomersAsync(): Promise<void> {
        try {
            const res:any = await this.get('customer/all').toPromise(); // Note: requires RxJS < 7
             if (res?.data?.length) {
                let temp: any[] = [];
                res.data.forEach((item: any) => {
                    item.name = [item.first_name, item.name].filter(Boolean).join(' '); // prénom facultatif (client créé pendant la vente)
                    temp.push(item);
                });
                this.CUSTOMERS = temp;
            }
            // Logic here will run *after* the data is set
        } catch (error) {
            console.error('Error fetching currencies', error);
        }
    }

    getExpenseTypes() {
        this.get('expense-category/all').subscribe((res: any) => (this.EXPENSE_TYPES = res?.data));
    }



    // FINANCE METHODS

    // GET MORE INFORMATIONS ABOUT SELECTED CURRENCY
    getPurchaseCurrency(currency_id: number): any {
        return this.CURRENCIES.find((item: any) => item.id == currency_id);
    }

    // GET MORE INFORMATIONS ABOUT SELECTED PACKAGING
    getSelectedPackagingDetails(packaging_id: number): any {
        return this.PACKAGING_TYPES.find((item: any) => item.id == packaging_id);
    }
    // FIND PRODUCT
    findProduct(product_id: number): any {
        return JSON.parse(JSON.stringify(this.PRODUCTS.find((item: any) => item.id == product_id)));
    }

    findProductsByKeyword( keyword: string): any {
        // 1. Split the search string into words (ignoring extra spaces)
        const words = keyword
            .trim()
            .split(/\s+/)
            .map(w => w.toLowerCase());

        // If PRODUCTS is empty, fetch it
        if(this.PRODUCTS.length == 0) {
            this.getProductsAsync();
        }
        
        // 2. Filter: for each product, we’ll join name+first_name and check every word
        return this.PRODUCTS.filter(cust => {
            // build the full name once, lowercase for case‑insensitive matching
            const fullName = `${cust.name}`.toLowerCase();

            // require that ALL words appear somewhere in fullName
            return words.every(word => fullName.includes(word));
        });
    }

    findProductByKeyword(keyword: string): any {
        const [firstMatch] = this.findProductsByKeyword(keyword);
        if (!firstMatch) {
            return undefined; // or throw an error, or return null, depending on your needs
        }
        // shallow‑clone via spread (deep clone if you only have primitives or nested plain objects)
        return { ...firstMatch };
    }

    // FIND PRODUCT
    findCurrency(currency_id: number): any {
        return JSON.parse(JSON.stringify(this.CURRENCIES.find((item: any) => item.id == currency_id)));
    }

    async findCurrencysByKeyword(keyword: string): Promise<any[]> {
        // 1. Split the search string into words (ignoring extra spaces)
        const words = keyword
            .trim()
            .split(/\s+/)
            .map(w => w.toLowerCase());

        // If CURRENCIES is empty, fetch it
        if (this.CURRENCIES.length == 0) {
            try {
                const res: any = await this.get('currency/all').toPromise(); // Note: requires RxJS < 7
                this.CURRENCIES = res?.data;
                // Logic here will run *after* the data is set
            } catch (error) {
                console.error('Error fetching currencies', error);
            }
        }
        // 2. Filter: for each currency, we’ll join name+first_name and check every word
        return this.CURRENCIES.filter(cust => {
            // build the full name once, lowercase for case‑insensitive matching
            const fullName = `${cust.name}`.toLowerCase();
            const fullCode = `${cust.code}`.toLowerCase();
            const fullSymbol = `${cust.symbol}`.toLowerCase();

            // require that ALL words appear somewhere in fullName
            return words.every(word => fullName.includes(word) || fullCode.includes(word) || fullSymbol.includes(word));
        });
    }

    async findCurrencyByKeyword(keyword: string): Promise<any> {
        const results = await this.findCurrencysByKeyword(keyword);
        const [firstMatch] = results;
        if (!firstMatch) {
            return undefined; // or throw an error, or return null, depending on your needs
        }
        // shallow‑clone via spread (deep clone if you only have primitives or nested plain objects)
        return { ...firstMatch };
    }


    // FIND CUSTOMER
    findCustomer(customer_id: number): any {
        return JSON.parse(JSON.stringify(this.CUSTOMERS.find((item: any) => item.id == customer_id)));
    }

    findCustomersByKeyword( keyword: string): any {
        // 1. Split the search string into words (ignoring extra spaces)
        const words = keyword
            .trim()
            .split(/\s+/)
            .map(w => w.toLowerCase());
        // If CUSTOMERS is empty, fetch it
        if(this.CUSTOMERS.length == 0) {
            this.getCustomersAsync();
        }
        
        // 2. Filter: for each customer, we’ll join name+first_name and check every word
        return this.CUSTOMERS.filter(cust => {
            // build the full name once, lowercase for case‑insensitive matching
            const fullName = `${cust.name} ${cust.first_name}`.toLowerCase();

            // require that ALL words appear somewhere in fullName
            return words.every(word => fullName.includes(word));
        });
    }

    findCustomerByKeyword(keyword: string): any {
        const [firstMatch] = this.findCustomersByKeyword(keyword);
        if (!firstMatch) {
            return undefined; // or throw an error, or return null, depending on your needs
        }
        // shallow‑clone via spread (deep clone if you only have primitives or nested plain objects)
        return { ...firstMatch };
    }

    // CONVERT ANY CURRENCY TO GMD
    convertfromAnyCurrencyToGmd(currency_id: number, amount: number): number {
        //get currency info
        const selected_currency: any = this.getPurchaseCurrency(currency_id);
        // start converting
        return (amount * selected_currency.exchange_rate) / selected_currency.value;
    }

    // CONVERT FROM GMD TO XOF
    convertFromGmdToAnyCurrency(currency_id: number, amount: number): number {
        //get currency info
        const selected_currency: any = this.getPurchaseCurrency(currency_id);
        // start converting
        return (amount * selected_currency.value) / selected_currency.exchange_rate;
    }

    // CONVERT FROM GMD TO XOF
    convertToAnyCurrency(from_currency_id: number, amount: number, destination_currency_id: number): number {
        //convert first to GMD
        const amount_in_gmd: number = this.convertfromAnyCurrencyToGmd(from_currency_id, amount);
        //Finnaly convert to selected currency
        return this.convertFromGmdToAnyCurrency(destination_currency_id, amount_in_gmd);

    }

    //marge
    margin(selling_price: number, cost_price: number, quantity: number): number {
        return selling_price - (cost_price * quantity);
    }

    // taux de rentabilité
    profit_rate(margin: number, cost_price: number, quantity: number): number {
        if (margin == 0) return 0;
        return ((margin) / (cost_price * quantity)) * 100;
    }

    // taux de la marge
    margin_rate(margin: number, selling_price: number): number {
        if (margin == 0 || selling_price == 0) return 0;

        return (margin / selling_price) * 100;
    }

    zeroOrValue(params: any[]): number {
        let result: number = 0
        params.forEach(item => {
            if (!isNaN(item)) {
                result = item;
            }
        });
        return result;
    }

    calculateItems(packaging: ('Carton' | 'Demi carton' | 'Douzaine' | 'Paquet' | 'Pièce'), package_quantity: number, repartition: { 'colisage_carton': number, 'colisage_paquet': number } = null): number {
        let result: number = 0;
        switch (packaging) {
            case 'Carton':
                result = package_quantity * repartition.colisage_carton;
                break;
            case 'Demi carton':
                result = package_quantity * (repartition.colisage_carton / 2);
                break;
            case 'Douzaine':
                result = package_quantity * 12;
                break;
            case 'Paquet':
                result = package_quantity * repartition.colisage_paquet;
                break;
            case 'Pièce':
                result = package_quantity * 1;
                break;
            default:
                break;
        }
        return result;
    }

    magazinOrWharehouse(packaging: ('Carton' | 'Demi carton' | 'Douzaine' | 'Paquet' | 'Pièce')): ('stock' | 'magazin_stock') {
        if (packaging == 'Carton') {
            return 'stock';
        }
        else {
            return 'magazin_stock';
        }

    }

    isStockAvailble(item_quantity: number, product_item: any): boolean {
        // if product item is a parent
        if (product_item.children_count) {
            if (item_quantity <= product_item.stock) {
                return true;
            }
        }
        else {  // GET STOCK FROM SELECTED PACKAGING
            //WAREHOUSE
            if (product_item.selected_packaging == 'Carton') {
                if (item_quantity <= product_item.stock) {
                    return true;
                }
            }
            else if (product_item.selected_packaging == 'Demi carton' && product_item.for_half_package_take_stock_from_wharehouse) {                
                if (item_quantity <= product_item.stock) {
                    return true;
                }
            }
            else {//MAGAZIN
                if (item_quantity <= product_item.magazin_stock) {
                    return true;
                }
            }
        }
        return false;
    }
}
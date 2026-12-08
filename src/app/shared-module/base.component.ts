import { OnInit, Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { PageService } from '../services/base/page.service';
import { AccountService } from '../services/account/account.service';
import { BaseService } from '../services/base/base.service';
import { AppInjector } from '../services/base/injector';
import { combineLatest, Subject } from 'rxjs';
import { map, debounceTime, distinctUntilChanged } from 'rxjs/operators';

declare var $: any;

export class BaseComponent implements OnInit {
  // CONFIGURATION
  public loading = false;
  public modalTitle = '';
  public titles;
  public profile = null;
  public serverUrl; // server base url for current root
  public canInitData = true; // say if data have to be initialized
  public canInitPaginate = true; // say if paginations have to be initialized
  public requesting = false; // fire when requesting something to the server
  public requestings: any; // is the same like requesting but contains many state requesting (object)
  // DATA
  public SOURCE: any; // we store data from server here
  public currentItem; // contains the current item
  public currentIndex: number; // contains the current index for element we want to edit, delete,....
  public paramsAreReady = false; // fire when all plugin options have been initialized
  public redirect = false; // say if we have to redirect the user after an action like add, edit, delete
  public functionToCall: any; // allow to store a function we ant to fire dynamicly
  public params: any; //store param from routes state that can be used in children component if needed
  public localUrlWithParam: string = '';
  public serverUrlWithParam: string = '';
  public getDataAnyway: boolean = true;
  public canGetProfileInfo = true;
  public purgeCacheBefore = false;
  public currentView = 'list'; // switch between view (list, edit,...)
  public tabs = 'default'; // switch between tabs (using url for example)
  public canSubscribeToData = true; // enable data subscription
  public id: number;
  public slug: string;
  public canGetById = false;
  public canGetBySlug = false;
  public canGetAllSlugParamaterFromApi = false;
  public canSearchAndFilter = true;
  public canSearch = true;
  /** Paramètres de l'adresse (?status=…) transmis tels quels au serveur, en plus de search, order et page. */
  public forwardedQueryParams: string[] = [];
  public searhBy: string = null;
  public messages: any;
  //allow children (by inheritance) to process something if data were correctly initialized
  public baseSubject = new Subject<any>();
  public serverPaginationUrl = '';
  /** Paramètres de la liste affichée (recherche, tri, filtres, page), gardés pour la recharger après une action. */
  private currentListQuery = '';
  public currentRouteParam = '';

  // store all the forms
  // {add:{}, edit:{}}
  public forms;
  public steps;

  //INjector
  public pageService: PageService;
  public accountService: AccountService;

  //added
  searchKeyword: string; //store search keyword
  hasMoreData: number = 0; //store if there is more data to load

  constructor(
    protected baseService: BaseService,
    public localUrl: string,
    public serverAdditionalUrlParam: string = '',
    public activatedRoute?: ActivatedRoute
  ) {
    const injector = AppInjector.getInjector();
    this.pageService = injector.get(PageService);
    this.accountService = injector.get(AccountService);
    this.localUrlWithParam = this.localUrl;
    this.forms = {};
    this.titles = {};
    this.steps = {};
    this.requestings = {};
    this.messages = {};
  }

  ngOnInit() {
    //DEFINE SERVER URL
    this.serverUrl =
      this.baseService.getServerUrl() + this.serverAdditionalUrlParam;
    this.serverUrlWithParam = this.serverUrl;
    this.localUrlWithParam = this.localUrl;
    //Init route param container
    this.params = {};
    this.params.sort_by = 'name-asc';

    if (this.canGetProfileInfo) {
      this.accountService.profile.subscribe((data: any) => {
        this.profile = data;

      });
    }

    if (this.purgeCacheBefore) {
      this.baseService.setData([]);
    }

    // Subscribe to service Data
    if (this.canSubscribeToData) {
      this.baseService.dataSubject.subscribe((res: any) => {
        if (res) {
          this.SOURCE = res;

          if (this.canInitPaginate && res.data) {
            //SEND PAGINATION INFO TO PROVIDER FOR PROCESSING if necessary
            if (res.data.current_page) {
              this.pageService.setPagination(
                res.data.current_page,
                res.data.last_page,
                this.localUrlWithParam
              );
              this.hasMoreData = res.data.current_page < res.data.last_page ?  (res.data.current_page+1) : 0;
            } else {
              this.pageService.setPagination(
                res.current_page,
                res.last_page,
                this.localUrlWithParam
              );
              this.hasMoreData = 0;
            }
          }
          this.serverPaginationUrl = '';
        } else {
          this.SOURCE = [];
        }
      });

      this.baseService.emitData();
    }

    if (!this.activatedRoute && this.canInitData) {
      this.init();
    }

    //listen to route param changes in serverUrl
    if (this.activatedRoute) {
      combineLatest([
        this.activatedRoute.paramMap,
        this.activatedRoute.queryParamMap
      ])
      .pipe(
        debounceTime(0), // Waits until the call stack clears
        distinctUntilChanged()
      )
      .subscribe(([paramMap, queryParamMap]) => {
        // EXAMPLE
        if (paramMap.has('status_id')) {
          this.serverUrlWithParam =
            this.serverUrl + '/by-status/' + paramMap.get('status_id');
          this.params.status_id = paramMap.get('status_id');
          // add etat param to local url navigation
          this.localUrlWithParam =
            this.localUrl + '/by-status/' + paramMap.get('status_id');
          this.currentRouteParam = 'status_id' + paramMap.get('status_id');
        }

        // General search
        if (paramMap.has('keyword') && this.canSearch) {
          this.serverUrlWithParam =
            this.serverUrl + '/search/' + paramMap.get('keyword');
          this.params.keyword = paramMap.get('keyword');
          // update angular local router
          this.localUrlWithParam =
            this.localUrl + '/search/' + paramMap.get('keyword');
          this.searchKeyword = paramMap.get('keyword');
        }

        // sort results by name
        if (paramMap.has('sort_by')) {
          this.serverUrlWithParam =
            this.serverUrl + '/sort/' + paramMap.get('sort_by');
          this.params.sort_by = paramMap.get('sort_by');
          // update angular local router
          this.localUrlWithParam =
            this.localUrl + '/sort/' + paramMap.get('sort_by');

        }

        //generate good link for pagination if exist
        
       this.currentListQuery = '';
       if (queryParamMap.has('search') || queryParamMap.has('order') || paramMap.has('page')
          || this.forwardedQueryParams.some((name) => queryParamMap.has(name))) {
          const params: string[] = [];

          this.forwardedQueryParams.forEach((name) => {
            if (queryParamMap.get(name)) {
              params.push(`${name}=${encodeURIComponent(queryParamMap.get(name))}`);
            }
          });
          
          if (queryParamMap.has('search')&& this.canSearch) {
            const searchValue = queryParamMap.get('search');
            if (searchValue) {
              params.push(`search=${encodeURIComponent(searchValue)}`);
              this.searchKeyword = searchValue;
              this.params.keyword = searchValue;
            }
          }
          
          if (queryParamMap.has('order')) {
            const orderValue = queryParamMap.get('order');
            if (orderValue) {
              params.push(`order=${encodeURIComponent(orderValue)}`);
              this.params.sort_by = orderValue;
            }
          }
          
          if (paramMap.has('page')) {
            const pageValue = paramMap.get('page');
            if (pageValue) {
              params.push(`page=${encodeURIComponent(pageValue)}`);
            }
          }
          
          if (params.length > 0) {
            this.serverPaginationUrl = '?' + params.join('&');
            this.currentListQuery = this.serverPaginationUrl;
          }
        }

        // check if data have been got from server were component is init
        if (this.canInitData) {
          this.init();
        }

        // ONLY USED FOR SHOWING (show details)
        if (this.canGetById) {
          this.baseService.single = null;
          if (paramMap.has('id')) {
            this.id = parseInt(paramMap.get('id'));
            if (this.id) {
              this.baseService.getById(this.id, true);
            } else {
              this.messages.invalidUrParam = 'invalidParam';
            }
          }
        }

        if (this.canGetBySlug) {
          if (paramMap.has('slug')) {
            this.slug = paramMap.get('slug').toString();
            if (this.slug) {
              this.baseService.getBySlug(
                this.slug,
                true,
                this.canGetAllSlugParamaterFromApi
              );
            } else {
              this.messages.invalidUrParam = 'invalidParam';
            }
          }
        }

        //AVAILBLE ONLY WITH FILTER DATA BY PARAM OR SEARHING
        if (this.canSearchAndFilter) {
          if (paramMap.has(this.searhBy)) {
            this.serverUrlWithParam =
              this.serverUrl +
              '/' +
              this.searhBy +
              '/' +
              paramMap.get(this.searhBy);
          }
        }
    });

    }
  }

  initDelete(id, index) {
    this.modalTitle = 'DELETING';
    this.currentItem = id;
    this.currentIndex = index;
  }

  delete(
    modalToClose = '#confirmModal',
    initData = false,
    callback?: string,
    customUrl?: string
  ) {
    this.requesting = true;
    this.requestings.delete = true;
    let url = customUrl || this.serverUrl;
    const id = this.currentItem.id || this.currentItem;
    this.baseService.delete(url + '/' + id).subscribe(
      (res: any) => {
        if (res.success) {
          if (!initData) {
            this.baseService.del(this.currentIndex);
          }
          this.baseService.notify('success', 'SUCCESS');
          modalToClose ? this.baseService.closeModal(modalToClose) : null;
          this.currentItem = null;
          this.requestings.delete = false;
          this.requesting = false;
          if (initData) {
            this.init();
          }
        } else {
          this.baseService.notify('warning', 'ERROR');
          this.requestings.delete = false;
          this.requesting = false;
        }
      },
      (error) => {
        modalToClose ? this.baseService.closeModal(modalToClose) : null;
        this.baseService.notify(
          'warning',
          'elementToDeleteNotFound',
          true,
          5000
        );
        this.requestings.delete = false;
        this.requesting = false;
      },
      () => {
        if (callback) {
          this[callback]();
        }
      }
    );
  }

  initArchive(id, index) {
    this.modalTitle = 'ARCHIVING';
    this.currentItem = id;
    this.currentIndex = index;
  }

  archive(
    modalToClose = '#confirmArchiveModal',
    archive= 1,
    callDelete = true,
    initData = false,
    callback?: string,
    customUrl?: string
  ) {
    this.requesting = true;
    let url = customUrl || this.serverUrl;
    const id = this.currentItem.id || this.currentItem;
    this.baseService
      .put(url + '/' + id, {archive: archive}).subscribe(
      (res: any) => {
        if (res.success) {
          if (callDelete && !initData) {
            this.baseService.del(this.currentIndex);
          }
          this.baseService.notify('success', 'SUCCESS');
          modalToClose ? this.baseService.closeModal(modalToClose) : null;
          this.currentItem = null;
          this.requesting = false;
          if (callDelete && initData) {
            this.init();
          }
          if(!callDelete) {
            this.baseService.single['archive'] = archive;
          }
        } else {
          this.baseService.notify('warning', 'ERROR');
          this.requesting = false;
        }
      },
      (error) => {
        modalToClose ? this.baseService.closeModal(modalToClose) : null;
        this.baseService.notify(
          'warning',
          'elementToArchiveNotFound',
          true,
          5000
        );
        this.requesting = false;
      },
      () => {
        if (callback) {
          this[callback]();
        }
      }
    );
  }

  delete_and_goto(routeToNavigateTo: string,) {
    this.requesting = true;
    this.requestings.delete = true;
    let url: string = this.serverUrl;
    console.log(this.serverUrl);

    const id = this.currentItem.id || this.currentItem;
    this.baseService.delete(url + '/' + id).subscribe(
      (res: any) => {
        if (res.success) {
          this.accountService.refrehSession();
          this.baseService.notify('success', 'SUCCESS');
          this.baseService.closeModal('#confirmModal');
          this.currentItem = null;
          this.requestings.delete = false;
          this.requesting = false;
          this.baseService.goTo(routeToNavigateTo);
        } else {
          this.baseService.notify('warning', 'impossibleToDeleteCampaign');
          this.requestings.delete = false;
          this.requesting = false;
        }
      },
      () => {
        this.baseService.closeModal('#confirmModal');
        this.baseService.notify(
          'warning',
          'elementToDeleteNotFound',
          true,
          5000
        );
        this.requestings.delete = false;
        this.requesting = false;
      }
    );
  }

  // get data with complex param or not
  init(optionnalParam = '') {
    // Rechargement après une action (sans paramètre) : même recherche, même tri, mêmes filtres, même page.
    const query = this.serverPaginationUrl || (optionnalParam ? '' : this.currentListQuery);
    this.baseService.init(
      this.serverUrlWithParam + optionnalParam + query,
      this.getDataAnyway
    );
  }

  // reset origin data
  resetData() {
    this.baseService.init(this.baseService.getServerUrl(), this.getDataAnyway);
  }

  // trigger search
  searchNow(keyword: string) {
    this.serverUrlWithParam = this.serverUrl + '/search/' + keyword;
    this.init();
  }

  // trigger pagination
  paginateNow(page: number) {
    this.serverPaginationUrl = '?page=' + page;
    this.init();
  }

  loadMore() {
    if(this.hasMoreData) {
      this.paginateNow(this.hasMoreData);
    }
  }

  setPropertieValue(properties: string, value: any) {
    this[properties] = value;
  }

  changeStep(properties: string, value: any) {
    this.steps[properties] = value;
  }

  invokeFunction(myFunction: string, value = null) {
    if (value) {
      this[myFunction](value);
    } else {
      this[myFunction]();
    }
  }

  toggleView(view: string) {
    this.currentView = view;
  }

  switchTabs(tabs: string) {
    if (tabs !== this.tabs) this.tabs = tabs;
  }

  addOrList() {
    this.currentView != 'add'
      ? (this.currentView = 'add')
      : (this.currentView = 'list');
  }

  setTitle(propertie: string, value: string) {
    this.titles[propertie] = value;
  }

  setFormControlValue(formName: string, control: string, value: any) {
    this.forms[formName].patchValue({ [control]: value });
  }

  // patch form controls value
  // shema [{control: '', value: ''}] for typical value
  // shema ['name'] form global value
  setArrayFormControlsValue(formName: string, shema: any[], globalValue?: any) {
    if (globalValue) {
      shema.forEach((element: any) => {
        this.forms[formName].patchValue({ [element]: globalValue });
      });
    } else {
      shema.forEach((element: any) => {
        this.forms[formName].patchValue({ [element.control]: element.value });
      });
    }
  }

  getFormControlValue(form: string, control: string): string {
    return this.forms[form].controls[control].value;
  }

  setCurrentItem(item: Object) {
    this.currentItem = item;
  }

  // STILL WOrKING ON THIS....
  printNow(block: string) {
    const template = `<!DOCTYPE html>
    <html>
        <head>
          <meta charset="UTF-8">
          <link href="/assets/css/style.css" rel="stylesheet" type="text/css" />
          <link rel="stylesheet" href="/assets/css/custom.css" media="all" />
          </head>
        <body>
            <h1 class="text-primary">Hello from the new window!</h1>
        </body>
    </html>`;

    const printContent = document.getElementById(block);
    const WindowPrt = window.open(
      '',
      '',
      'left=0,top=0,width=900,height=900,toolbar=0,scrollbars=0,status=0'
    );
    // WindowPrt.document.write(printContent.innerHTML);
    WindowPrt.document.write(template);
    WindowPrt.document.close();
    WindowPrt.focus();
    WindowPrt.print();
    WindowPrt.close();
  }
}

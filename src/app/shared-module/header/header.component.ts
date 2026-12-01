import { Component, OnInit, Input } from '@angular/core';
import { AccountService } from 'src/app/services/account/account.service';
import { FormBuilder, FormGroup, Validators, Form } from '@angular/forms';
import * as system from '../../helpers/app.info';
import { SearchService } from 'src/app/services/base/search.service';
import { MenuStateService } from 'src/app/services/shared/menu-state.service';
import { ActivatedRoute } from '@angular/router';
import { combineLatest } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';

declare var $: any;
declare var jQuery: any;

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.css'],
})
export class HeaderComponent implements OnInit {
  @Input() title: any;

  PROFILE: any = null;
  APP_INFO: any = system.AppInfo;
  MENU: any[] = [];
  keyword: any;

  constructor(
    public accountService: AccountService,
    public searchService: SearchService,
    public activatedRoute: ActivatedRoute,
    public menuState: MenuStateService
  ) {}

  ngOnInit() {
    this.js();

    this.accountService.profile.subscribe((data: any) => {
      this.PROFILE = data;
    });

    // keep search's keyword in input after serach operation or a page's refreshing
    combineLatest([
            this.activatedRoute.paramMap,
            this.activatedRoute.queryParamMap
          ])
          .pipe(
            debounceTime(0), // Waits until the call stack clears
            distinctUntilChanged()
          )
          .subscribe(([paramMap, queryParamMap]) => {
      if (paramMap.has('keyword')) {
        this.keyword = paramMap.get('keyword');
      }
      if (queryParamMap.has('search')) {
        this.keyword = queryParamMap.get('search');
      }
    });

    this.searchService.set_notification();
  }

  private js() {
    //toggle sidebar
    $('.nav-control').on('click', function () {
      $('#main-wrapper').toggleClass('menu-toggle'),
        $('.hamburger').toggleClass('is-active');
    });
    //enable right sidebar
    jQuery('.bell-link').on('click', function () {
      jQuery('.chatbox').addClass('active');
    });
    //disable right sidebar
    jQuery('.chatbox-close').on('click', function () {
      jQuery('.chatbox').removeClass('active');
    });
  }
}

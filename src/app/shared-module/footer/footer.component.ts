import { Component, OnInit } from '@angular/core';

import * as system from '../../helpers/app.info';

@Component({
  selector: 'app-footer',
  templateUrl: './footer.component.html',
  styleUrls: ['./footer.component.css']
})
export class FooterComponent implements OnInit {
  APP_INFO: any = system.AppInfo;
  constructor() { }

  ngOnInit() {
  }

}

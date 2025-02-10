import { Component, OnInit } from '@angular/core';
declare var $:any;
declare var PerfectScrollbar:any;
@Component({
  selector: 'app-sidebar-right',
  templateUrl: './sidebar-right.component.html',
  styleUrls: ['./sidebar-right.component.css']
})
export class SidebarRightComponent implements OnInit {

  constructor() { }

  ngOnInit(): void {
  }

  js(){
    const ps1 = new PerfectScrollbar('.sidebar-right', {
      useBothWheelAxes:true,
      suppressScrollX:true,
    });
  }

}

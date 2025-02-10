import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'app-nodata',
  templateUrl: './nodata.component.html',
  styleUrls: ['./nodata.component.css']
})
export class NodataComponent implements OnInit {
  @Input() message :string;
  @Input() searchKeyword :string;
  constructor() { }

  ngOnInit() {
  }

}

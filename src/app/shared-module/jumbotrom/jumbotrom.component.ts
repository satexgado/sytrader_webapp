import { Component, OnInit, Input } from '@angular/core';

@Component({
  selector: 'app-jumbotrom',
  templateUrl: './jumbotrom.component.html',
  styleUrls: ['./jumbotrom.component.css']
})
export class JumbotromComponent implements OnInit {

  @Input() title: string;
  @Input() links: any[];
  constructor() { }

  ngOnInit(): void {
  }

}

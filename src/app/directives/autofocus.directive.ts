import { Directive, ElementRef } from '@angular/core';
declare var $: any;
declare var jQuery: any;
@Directive({
  selector: '[autofocusnow]'
})
export class AutofocusDirective {
  constructor(private host: ElementRef) { }

  ngAfterViewInit() {

    this.host.nativeElement.focus();


    // document.getElementById("packaging_select").click();
    // $('#packaging_select').trigger('click');
  }

}
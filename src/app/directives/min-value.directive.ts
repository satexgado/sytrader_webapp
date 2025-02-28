import { Directive, ElementRef, HostListener } from '@angular/core';

@Directive({
  selector: '[appMinValue]'
})
export class MinValueDirective {
  private min = 1;

  constructor(private el: ElementRef<HTMLInputElement>) {
    // Set HTML5 validation attributes
    this.el.nativeElement.min = this.min.toString();
  }

  @HostListener('blur')
  onBlur() {
    this.validateInput();
  }

  @HostListener('input')
  onInput() {
    this.preventInvalidInput();
  }

  private validateInput() {
    const value = this.el.nativeElement.value;
    const numericValue = Number(value);
    
    if (value === '' || isNaN(numericValue)) {
      this.updateValue(this.min);
    } else if (numericValue < this.min) {
      this.updateValue(this.min);
    }
  }

  private preventInvalidInput() {
    const value = this.el.nativeElement.value;
    const numericValue = Number(value);
    
    // Prevent negative values immediately
    if (!isNaN(numericValue)) {
      if (numericValue < this.min) {
        this.updateValue(this.min);
      }
    }
  }

  private updateValue(newValue: number) {
    // Update both the view and trigger Angular's change detection
    this.el.nativeElement.value = newValue.toString();
    // Dispatch input event to notify Angular of changes
    this.el.nativeElement.dispatchEvent(new Event('input'));
    // Dispatch change event for form integration
    this.el.nativeElement.dispatchEvent(new Event('change'));
  }
}
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { HomeStatComponent } from './home-stat/home-stat.component';

@NgModule({
  declarations: [HomeStatComponent],
  imports: [CommonModule, RouterModule],
  exports: [HomeStatComponent],
})
export class AddonsModule {}

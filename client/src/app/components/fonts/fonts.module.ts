import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FontsComponent } from './fonts.component';


@NgModule({
  imports: [
    CommonModule
  ],
  exports: [
    FontsComponent
  ],
  declarations: [FontsComponent]
})
export class FontsModule {}

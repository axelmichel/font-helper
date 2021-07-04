import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FontsComponent } from './fonts.component';
import { filterBySelectedKeyPipe } from '../../shared/pipes/filterBySelectedKey.pipe';
import { FormsModule } from '@angular/forms';

@NgModule({
  imports: [
    CommonModule,
    FormsModule
  ],
  exports: [
    FontsComponent
  ],
  declarations: [FontsComponent, filterBySelectedKeyPipe]
})
export class FontsModule {}

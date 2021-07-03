import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { FontsManagementPageComponent } from './fonts-management-page.component';

@NgModule({
  imports: [
    CommonModule
  ],
  exports: [
    FontsManagementPageComponent
  ],
  declarations: [FontsManagementPageComponent]
})
export class FontsManagementPageModule {}

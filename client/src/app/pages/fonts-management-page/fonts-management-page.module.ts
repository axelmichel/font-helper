import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { FontsManagementPageComponent } from './fonts-management-page.component';
import { FontsModule } from '../../components/fonts';

@NgModule({
  imports: [
    CommonModule,
    FontsModule
  ],
  exports: [
    FontsManagementPageComponent
  ],
  declarations: [FontsManagementPageComponent]
})
export class FontsManagementPageModule {}

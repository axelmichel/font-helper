import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import {
  FontsManagementPageComponent
} from './pages';


const routes: Routes = [
  {
    path: 'fonts',
    component: FontsManagementPageComponent,
  },
  {
    path: '**', redirectTo: '/fonts'
  }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }

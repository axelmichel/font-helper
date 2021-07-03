import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FontsManagementPageComponent } from './fonts-management-page.component';

describe('FontsManagementPageComponent', () => {
  let component: FontsManagementPageComponent;
  let fixture: ComponentFixture<FontsManagementPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ FontsManagementPageComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(FontsManagementPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

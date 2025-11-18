import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DialogExcel } from './dialog-excel';

describe('DialogExcel', () => {
  let component: DialogExcel;
  let fixture: ComponentFixture<DialogExcel>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DialogExcel]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DialogExcel);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

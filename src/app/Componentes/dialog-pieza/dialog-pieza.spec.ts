import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DialogPieza } from './dialog-pieza';

describe('DialogPieza', () => {
  let component: DialogPieza;
  let fixture: ComponentFixture<DialogPieza>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DialogPieza]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DialogPieza);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

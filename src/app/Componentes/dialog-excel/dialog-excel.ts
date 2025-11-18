import { Component } from '@angular/core';
import { Inject } from '@angular/core';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';

@Component({
  selector: 'app-dialog-excel',
  imports: [],
  templateUrl: './dialog-excel.html',
  styleUrl: './dialog-excel.css',
})
export class DialogExcel {
  constructor(@Inject(MAT_DIALOG_DATA) public data: any[][]) {}
}

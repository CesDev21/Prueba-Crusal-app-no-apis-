import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import * as XLSX from 'xlsx';

@Component({
  selector: 'app-dialog-excel',
  imports: [],
  template: `
    <div>
      @if (excelData.length > 0) {
        <table>
          <tr>
            @for (col of excelData[0]; track $index) {
              <th>{{ col }}</th>
            }
          </tr>
          @for (row of excelData.slice(1); track $index) {
            <tr>
              @for (cell of row; track $index) {
                <td>{{ cell }}</td>
              }
            </tr>
          }
        </table>
      } @else {
        <div class="loader-container">
          <div class="loader"></div>
          <div style="text-align:center;">Cargando...</div>
        </div>
      }
    </div>
  `,
  styleUrls: ['./dialog-excel.css'],
})
export class DialogExcel {
  excelData: any[][] = [];

  constructor(@Inject(MAT_DIALOG_DATA) public data: { url: string }) {
    this.cargarExcel(data.url);
  }

  cargarExcel(url: string) {
    fetch(url)
      .then(res => res.arrayBuffer())
      .then(buffer => {
        const workbook = XLSX.read(buffer, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        this.excelData = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName], { header: 1 });
      })
      .catch(() => {
        this.excelData = [];
      });
  }
}

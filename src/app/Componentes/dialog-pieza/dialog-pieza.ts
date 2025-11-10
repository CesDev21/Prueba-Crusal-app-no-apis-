import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { CommonModule } from '@angular/common';
import { MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule, } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { FormsModule } from '@angular/forms';
import { CodigoBarras } from '../codigo-barras/codigo-barras';

@Component({
  selector: 'app-dialog-pieza',
  imports: [CommonModule, MatDialogModule, MatFormFieldModule, MatButtonModule, MatInputModule, FormsModule],
  standalone: true,
  templateUrl: './dialog-pieza.html',
  styleUrl: './dialog-pieza.css',
})
export class DialogPieza {
  horas: number = 0;
  cantidad: number | null = null;
  nombre: string = '';

  constructor(
    public dialogRef: MatDialogRef<DialogPieza>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {
    this.nombre = data?.nombre || ''; // Asegúrate de que `data.nombre` contiene el valor esperado
  }

  guardar() {
    this.dialogRef.close({
      cantidad: this.cantidad
    });
  }

  calcularHoras() {
    this.horas = this.cantidad ? Math.round(this.cantidad * 0.5 * 60) : 0;
  }

  preventSigns(event: KeyboardEvent) {
    if (event.key === '+' || event.key === '-' || event.key === '.' || event.key === '*' || event.key === '/') {
      event.preventDefault();
    }
  }

  limitDigits(event: any) {
    const value = event.target.value;
    if (value.length > 2) {
      event.target.value = value.slice(0, 2);
      this.cantidad = Number(event.target.value);
    }
  }

}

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
  imports: [CommonModule, MatDialogModule, MatFormFieldModule, MatButtonModule, MatInputModule, FormsModule, CodigoBarras],
  standalone: true,
  templateUrl: './dialog-pieza.html',
  styleUrl: './dialog-pieza.css',
})
export class DialogPieza {
  pieza: any;
  despacho: any;
  talla: any;
  cantidad: number;

  constructor(
    public dialogRef: MatDialogRef<DialogPieza>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {
    this.pieza = data.pieza;
    this.despacho = data.despacho;
    this.talla = data.talla;
    this.cantidad = data.pieza.cantidad ?? 0;
  }

  aumentar() {
    this.cantidad++;
  }

  disminuir() {
    if (this.cantidad > 0) this.cantidad--;
  }

  get codigoBarras(): string {
    if (!this.pieza || !this.despacho || !this.talla) return '';
    return `${this.despacho.op}-${this.talla.columnas}-${this.pieza.nombre}-${this.cantidad}`;
  }

  guardar() {
    this.dialogRef.close({
      ...this.pieza,
      cantidad: this.cantidad
    });
  }

}

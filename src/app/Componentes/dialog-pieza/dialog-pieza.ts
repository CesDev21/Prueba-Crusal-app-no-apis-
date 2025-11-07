import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { CommonModule } from '@angular/common';
import { MatDialogModule } from '@angular/material/dialog';
import { matFormFieldAnimations, MatFormFieldModule, MatFormFieldControl } from '@angular/material/form-field';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-dialog-pieza',
  imports: [CommonModule, MatDialogModule, MatFormFieldModule, MatButtonModule],
  standalone: true,
  templateUrl: './dialog-pieza.html',
  styleUrl: './dialog-pieza.css',
})
export class DialogPieza {

  pieza = { nombre: '', cantidad: null };

  constructor(public dialogRef: MatDialogRef<DialogPieza>) { }

  guardar() {
    this.dialogRef.close(this.pieza);
  }
}

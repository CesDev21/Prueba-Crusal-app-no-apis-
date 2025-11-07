import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { CommonModule } from '@angular/common';
import { MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule,  } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-dialog-pieza',
  imports: [CommonModule, MatDialogModule, MatFormFieldModule, MatButtonModule, MatInputModule, FormsModule],
  standalone: true,
  templateUrl: './dialog-pieza.html',
  styleUrl: './dialog-pieza.css',
})
export class DialogPieza {

  pieza: any;
  constructor(
    public dialogRef: MatDialogRef<DialogPieza>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {
    //  data recibida
    this.pieza = data;
  }

  guardar() {
    // solo cierra el diálog
    this.dialogRef.close();
  }
}

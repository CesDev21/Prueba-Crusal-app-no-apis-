import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { CommonModule } from '@angular/common';
import { MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule, } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { FormsModule } from '@angular/forms';
import Swal from 'sweetalert2';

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
  maxPiezas: number = 0;
  mostrarErrorMaximo: boolean = false;

  constructor(
    public dialogRef: MatDialogRef<DialogPieza>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {
    this.nombre = data?.nombre || ''; // Asegúrate de que `data.nombre` contiene el valor esperado
    this.maxPiezas = data?.cantidad || 0;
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

  onInputChange(event: Event) {
  const input = event.target as HTMLInputElement;
  let value = input.value;

  // Eliminar caracteres prohibidos
  value = value.replace(/[^0-9]/g, ''); // solo números permitidos

  // Limitar máximo
  if (Number(value) > this.maxPiezas) {
    this.mostrarErrorMaximo = true;
    value = this.maxPiezas.toString(); // opcional: forzar al máximo
  } else {
    this.mostrarErrorMaximo = false;
  }

  // Actualizar ngModel
  this.cantidad = Number(value);
}

  /* Habilitar boton Ok en caso de el input este lleno, caso contrario se prohibira */
  onCantidadChange(value: any) {
    this.cantidad = Number(value);
    console.log('Cantidad ingresada:', this.cantidad);

    this.mostrarErrorMaximo = this.cantidad > this.maxPiezas;
  }

  get isCantidadValida(): boolean {
    return this.cantidad !== null && this.cantidad > 0;
  }

  AlertaSwal(): void {
    Swal.fire({
      title: '¿Deseas Imprimir Boleta?',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Sí, Imprimir!',
      cancelButtonText: 'Cancelar',
      customClass: {
        popup: 'swal-popup',
        confirmButton: 'btn-confirmar',
        cancelButton: 'btn-cancelar'
      },
      buttonsStyling: false
    }).then(result => {
      if (result.isConfirmed) {
        localStorage.removeItem('isLoggedIn'); // Limpia sesión si usas esta lógica
        //this.router.navigate(['/auth/login']);
      }
    });

  }
}
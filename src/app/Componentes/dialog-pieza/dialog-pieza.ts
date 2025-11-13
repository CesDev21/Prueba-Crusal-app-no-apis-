import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { CommonModule } from '@angular/common';
import { MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule, } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import Swal from 'sweetalert2';
import JsBarcode from 'jsbarcode';

@Component({
  selector: 'app-dialog-pieza',
  imports: [CommonModule, MatDialogModule, MatFormFieldModule, MatButtonModule, MatInputModule, FormsModule],
  standalone: true,
  templateUrl: './dialog-pieza.html',
  styleUrl: './dialog-pieza.css',
})

export class DialogPieza {
  horas: number = 0;
  maxPiezas: number = 0;
  mostrarErrorMaximo: boolean = false;
  tiempo: number = 0;

  iddh: number = 0;
  idusr: number = 0;
  idmaq: number = 0;
  turno: number = 0;
  area: string = 'TEJIDO';
  pieza: string = '';
  tvalor: number = 0;
  cantidad: number | null = null;
  talla: string = '';
  arreglo: number = 0;
  fallo: number = 0;
  fecha: string = '';   
  estado: string = '';

  mostrarCodigoBarras: boolean = false;

  constructor(
    public dialogRef: MatDialogRef<DialogPieza>, private http: HttpClient,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {
    this.pieza = data?.pieza?.nombre || ''; // Asegúrate de que `data.nombre` contiene el valor esperado
    this.maxPiezas = data?.pieza?.cantidad || 0;
    this.tiempo = data?.pieza?.tiempo || 0;
    console.log('Datos recibidos en el diálogo:', data);
  }

  EnviarProduccion(produccionData: {
  }) {
    const url = `https://192.168.2.119:8080/api/production`;

    // Cuerpo del POST, incluye los campos esperados por el backend
    const body = {
      idpr: 0, 
      //iddh: produccionData.iddh,
      //idusr: produccionData.idusr,
      //idmaq: produccionData.idmaq,
      //turno: produccionData.turno,
      area: 'TEJIDO',
      operacion: this.pieza,
      //tvalor: produccionData.tvalor,
      cantidad: this.maxPiezas,
      //talla: produccionData.talla,
      //arreglo: produccionData.arreglo,
      //fallo: produccionData.fallo,
      //fecha: produccionData.fecha,
      //estado: produccionData.estado
    };

    console.log('[EnviarProduccion] Enviando datos:', body);

    this.http.post(url, body).subscribe({
      next: (response) => {
        console.log('[EnviarProduccion] Producción registrada correctamente:', response);
      },
      error: (err) => {
        console.error('[EnviarProduccion] Error al enviar producción:', err);
      }
    });
  }


  guardar() {
    this.dialogRef.close({
      cantidad: this.cantidad
    });
  }

  calcularHoras() {
    if (!this.cantidad || this.cantidad <= 0) {
      this.horas = 0;
      return;
    }

    this.horas = this.cantidad * this.tiempo;

    console.log(`[DialogPieza] Cálculo de tiempo: ${this.cantidad} × ${this.tiempo} = ${this.horas} horas`);
  }

  preventSigns(event: KeyboardEvent) {
    if (event.key === '+' || event.key === '-' || event.key === '.' || event.key === '*' || event.key === '/') {
      event.preventDefault();
    }
  }

  onKeyPress(event: KeyboardEvent) {
    const input = event.key;
    if (!/^[0-9]$/.test(input)) {
      event.preventDefault();
      return;
    }

    const nextValue = Number(`${this.cantidad ?? ''}${input}`);

    if (nextValue > this.maxPiezas) {
      event.preventDefault();
      this.mostrarErrorMaximo = true; // activamos mensaje
      return;
    }

    this.mostrarErrorMaximo = false; // ocultamos si está dentro del límite
  }

  onCantidadChange(value: any) {
    this.cantidad = Number(value);
    //console.log('Cantidad ingresada:', this.cantidad);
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
        this.generarCodigoBarras(this.data.prenda);
      }
    });
  }

  generarCodigoBarras(prenda: any) {
    if (!prenda) {
      console.warn('[generarCodigoBarras] No se recibió prenda.');
      return;
    }

    this.mostrarCodigoBarras = true;

    // Esperamos un pequeño tiempo para que Angular renderice el <canvas>
    setTimeout(() => {
      const canvas = document.getElementById('barcode') as HTMLCanvasElement;
      if (!canvas) {
        console.error('[generarCodigoBarras] No se encontró el elemento canvas');
        return;
      }

      const data = `${prenda.mod || 'N/A'} - ${prenda.prog || 'N/A'} - ${prenda.tej || 'N/A'} - ${prenda.tit || 'N/A'}`;

      // Generar el código de barras
      JsBarcode(canvas, data, {
        format: 'CODE128',
        displayValue: true,
        fontSize: 14,
        lineColor: '#000',
        width: 0.8,
        height: 60
      });

      console.log('[generarCodigoBarras] Código de barras generado:', data);

      // Abrir impresión solo del canvas usando creación de elementos moderna
      const ventanaPrint = window.open('', '_blank');
      if (ventanaPrint) {
        const doc = ventanaPrint.document;

        // Limpiar contenido previo
        doc.open();
        doc.body.innerHTML = '';

        // Estilos para centrar el canvas
        const style = doc.createElement('style');
        style.textContent = `
        body {
          display: flex;
          justify-content: center;
          align-items: center;
          height: 100vh;
          margin: 0;
        }
      `;
        doc.head.appendChild(style);

        // Clonar el canvas y agregarlo al body
        const canvasClone = canvas.cloneNode(true) as HTMLCanvasElement;
        doc.body.appendChild(canvasClone);

        // Imprimir y cerrar
        ventanaPrint.focus();
        ventanaPrint.print();
        ventanaPrint.close();
      } else {
        console.error('[generarCodigoBarras] No se pudo abrir la ventana de impresión.');
      }

    }, 100);
  }
}
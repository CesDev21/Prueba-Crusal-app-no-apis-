import { Component, Inject, ViewChild } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { CommonModule } from '@angular/common';
import { MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule, } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { MatDialog } from '@angular/material/dialog';
import { environment } from '../../../environments/environment.local';
import Swal from 'sweetalert2';
import html2canvas from 'html2canvas';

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
  mod: string = '';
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
  color: string = '';
  userName: string = '';

  programador: string = '';
  tejido: string = '';
  titulo: string = '';
  cliente: string = '';
  despacho: string = '';

  @ViewChild('impresionDialog') impresionDialogTemplate: any;
  impresionDialogRef: any;

  constructor(
    public dialogRef: MatDialogRef<DialogPieza>, private http: HttpClient, private dialog: MatDialog,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {
    //PIEZA
    this.pieza = data?.pieza?.nombre || '';
    this.maxPiezas = data?.pieza?.cantidad || 0;
    this.tiempo = data?.pieza?.tiempo || 0;
    this.mod = data?.prenda?.mod || '';

    // DESPACHO
    this.iddh = data?.prenda?.iddh || 0;
    this.idmaq = data?.idmaq || 0;
    this.talla = data?.talla?.nombre || '';
    this.area = 'TEJIDO';
    this.despacho = data?.prenda?.desp || '';
    this.cliente = data?.prenda?.cli || '';

    //USUARIO
    this.idusr = data?.usuario || 0;

    //TURNO
    this.turno = new Date().getHours() < 15 ? 480 : 720;

    //arreglo y fallo
    this.arreglo = 0;
    this.fallo = 0;

    //tvalor
    this.tvalor = data?.tvalor || 0;

    //color
    this.color = data?.prenda?.col || '';

    //Nom Usuario
    this.userName = data?.userName || '';

    //DESC prog, tejido, titulo
    this.programador = data?.prenda?.prog || '';
    this.tejido = data?.prenda?.tej || '';
    this.titulo = data?.prenda?.tit || '';

    //FECHA
    const ahora = new Date();
    const año = ahora.getFullYear();
    const mes = String(ahora.getMonth() + 1).padStart(2, '0');
    const dia = String(ahora.getDate()).padStart(2, '0');
    const horas = String(ahora.getHours()).padStart(2, '0');
    const minutos = String(ahora.getMinutes()).padStart(2, '0');
    const segundos = String(ahora.getSeconds()).padStart(2, '0');

    this.fecha = `${año}-${mes}-${dia}T${horas}:${minutos}:${segundos}`;
    //console.log('Datos recibidos en el diálogo:', data, this.area);
  }

  EnviarProduccion() {
    const url = `${environment.apiUrl}/production`;
    const body = {
      iddh: this.iddh,
      idusr: this.idusr,
      idmaq: this.idmaq,
      turno: this.turno,
      area: this.area,
      operacion: this.pieza,
      tvalor: this.tvalor,
      cantidad: this.cantidad,
      talla: this.talla,
      arreglo: this.arreglo,
      fallo: this.fallo,
      fecha: this.fecha,
      estado: "TEJIDO"
    };

    console.log('[EnviarProduccion] Enviando datos:', body);

    this.http.post(url, body).subscribe({
      next: (response) => {
        console.log('[EnviarProduccion] Datos enviados con éxito:', response);

        // Imprimir boleta
        this.imprimirTabla();

        // Cerrar diálogo y enviar señal para actualizar
        this.dialogRef.close({
          success: true,
          recargarPiezas: true,
          iddh: this.iddh,
          idmod: this.data.prenda?.idmod,
          tvalor: this.tvalor,
          tcol: this.data.talla?.columnas  // Agregamos la columna de talla
        });
      },
      error: (err) => {
        console.error('[EnviarProduccion] Error al enviar producción:', err);
      }
    });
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
      this.cantidad = this.maxPiezas;
      this.mostrarErrorMaximo = true;
      this.calcularHoras();
      return;
    }
    this.mostrarErrorMaximo = false;
  }

  onCantidadChange(value: any) {
    // Si el input está vacío, deja cantidad en null y oculta el mensaje de error
    if (value === '' || value === null || value === undefined) {
      this.cantidad = null;
      this.mostrarErrorMaximo = false;
      this.calcularHoras();
      return;
    }
    this.cantidad = Number(value);
    if (this.cantidad <= this.maxPiezas) {
      this.mostrarErrorMaximo = false;
      this.calcularHoras();
    } else {
      this.cantidad = this.maxPiezas;
      this.mostrarErrorMaximo = true;
      this.calcularHoras(); // Calcula usando el máximo permitido
    }
  }

  get isCantidadValida(): boolean {
    return this.cantidad !== null && this.cantidad > 0;
  }

  calcularHoras() {
    if (!this.cantidad || this.cantidad <= 0) {
      this.horas = 0;
      return;
    }
    this.horas = this.cantidad * this.tiempo;
    //console.log(`[DialogPieza] Cálculo de tiempo: ${this.cantidad} × ${this.tiempo} = ${this.horas} horas`);
  }

  AlertaSwal(): void {
    const fechaImpresion = this.fecha.replace('T', '<br>');
    /*
    console.log({
      mod: this.mod, cliente: this.cliente, fecha: this.fecha, cantidad: this.cantidad, descripcion: `${this.programador} ${this.tejido} ${this.titulo}`, talla: this.talla, despacho: this.despacho, color: this.color, operario: this.userName
    });*/
    Swal.fire({
      title: '¿Deseas Imprimir datos?',
      html: `
      <div class="swal-boleta-label" style="margin-top:8px; padding:0; border-radius:6px; background:#fff; max-width: 420px; margin: 0 auto;">
        <table style="width:100%; border-collapse:collapse; font-size:1.1em; font-family: Arial, sans-serif; table-layout: fixed; border:3px solid #000;">
          <tr style="font-weight:bold;">
            <td style=" border:1.5px solid #000; color: #000000ff; padding:6px 5px; text-align:center; width:20%;">${this.cliente}</td>
            <td style=" border:1.5px solid #000; color: #000000ff; padding:6px 14px; text-align:center; width:16.66%;">${this.pieza}</td>
            <td style=" border:1.5px solid #000; color: #000000ff; padding:6px 14px; text-align:center; width:16.66%;">${this.despacho}</td>
          </tr>
          <tr style="font-weight:bold;">
            <td style="border:1.5px solid #000; color: #000000ff; padding:6px 0px; text-align:center; width:20%; letter-spacing: 2px;">${this.mod}</td>
            <td style="border:1.5px solid #000; color: #000000ff; padding:6px 14px; text-align:center; width:16.66%;">${this.talla}</td>
            <td style="border:1.5px solid #000; color: #000000ff; padding:6px 14px; text-align:center; width:16.66%;">${this.userName}</td>
          </tr>
          <tr style="font-weight:bold;">
            <td style="border:1.5px solid #000; color: #000000ff; padding:6px 0px; text-align:center; width:20%; letter-spacing: 0.4px;">${this.color}</td>
            <td style="border:1.5px solid #000; color: #000000ff; padding:6px 14px; text-align:center; width:16.66%;">${this.cantidad}</td>
            <td style="border:1.5px solid #000; color: #000000ff; padding:6px 0px; text-align:center; width:16.66%; letter-spacing: 0.4px;">${fechaImpresion}</td>
          </tr>
        </table>
      </div>
    `,
      showCancelButton: true,
      confirmButtonText: 'Si, Imprimir!',
      cancelButtonText: 'Cancelar',
      customClass: {
        popup: 'swal-popup',
        confirmButton: 'btn-confirmar',
        cancelButton: 'btn-cancelar'
      },
      buttonsStyling: false,
      didOpen: () => {
        //document.querySelector('.btn-confirmar')?.addEventListener('click', imprimirSoloTablaSwal);
      }
    }).then(result => {
      if (result.isConfirmed) {
        this.imprimirTabla();
        //this.EnviarProduccion();
      }
    });
  }

  imprimirTabla(dialogRef?: MatDialogRef<DialogPieza>) {
    const tabla = document.querySelector('.swal-boleta-label') as HTMLElement;
    if (!tabla) {
      console.error('[imprimirTabla] No se encontró la tabla para exportar.');
      return;
    }
    html2canvas(tabla, {
      scale: 2, // Mejor calidad para impresión térmica
      backgroundColor: '#fff'
    }).then(canvas => {
      const imgData = canvas.toDataURL('image/png');
      const width = 1450;
      const height = 1100;
      const left = window.screenX + (window.outerWidth - width) / 2;
      const top = window.screenY + (window.outerHeight - height) / 2;
      const printWindow = window.open(
        '',
        '',
        `width=${width},height=${height},left=${left},top=${top},modal=yes,toolbar=no,location=no,status=no,menubar=no,scrollbars=no,resizable=no`
      );
      if (printWindow) {
        printWindow.document.write(`
        <html>
          <head>
            <title>Imprimir Boleta</title>
            <style>
              @media print {
                body {
                  margin: 0;
                  width: 76mm;
                  height: 52mm;
                  display: flex;
                  justify-content: center;
                  align-items: center;
                  background: #fff;
                }
                img {
                  width: 76mm !important;
                  height: 52mm;
                  max-height: 52mm;
                  display: block;
                  margin: 0 auto;
                }
              }
              body {
                margin: 0;
                width: 76mm;
                height: 52mm;
                display: flex;
                justify-content: center;
                align-items: center;
                background: #fff;
              }
              img {
                width: 76mm !important;
                height: 52mm;
                max-height: 52mm;
                display: block;
                margin: 0 auto;
              }
            </style>
          </head>
          <body>
            <img src="${imgData}" />
            <script>
              window.onload = function() {
                console.log('[printWindow] onload: Llamando a window.print()');
                window.print();
              }
              window.onafterprint = function() {
                console.log('[printWindow] onafterprint: Cerrando ventana');
                window.close();
              }
            <\/script>
          </body>
        </html>
      `);
        printWindow.document.close();

        printWindow.onafterprint = () => {

        };
      } else {
        console.error('[imprimirTabla] No se pudo abrir la ventana de impresión.');
        //this.EnviarProduccion();
      }
    }).catch(err => {
      console.error('[imprimirTabla] Error en html2canvas:', err);
    });
  }

}


/*
generarCodigoBarras(prenda: any) {
  if (!prenda) {
    //console.warn('[generarCodigoBarras] No se recibió prenda.');
    return;
  }

  this.mostrarCodigoBarras = true;

  // Esperamos un pequeño tiempo para que Angular renderice el <canvas>
  setTimeout(() => {
    const canvas = document.getElementById('barcode') as HTMLCanvasElement;
    if (!canvas) {
      //console.error('[generarCodigoBarras] No se encontró el elemento canvas');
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
}*/


import { Component, Inject, ViewChild, OnDestroy } from '@angular/core';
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
import { QzService } from '../../../core/services/qz-service';
import { WebusbService } from '../../../core/services/webusb-service';
import EscPosEncoder from 'escpos-buffer';


@Component({
  selector: 'app-dialog-pieza',
  imports: [CommonModule, MatDialogModule, MatFormFieldModule, MatButtonModule, MatInputModule, FormsModule],
  standalone: true,
  templateUrl: './dialog-pieza.html',
  styleUrl: './dialog-pieza.css',
  providers: [QzService]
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
  private usbDevice: USBDevice | null = null;

  constructor(
    public dialogRef: MatDialogRef<DialogPieza>, private http: HttpClient, private dialog: MatDialog, private qzService: QzService, private webusbService: WebusbService,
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

  /*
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
        //this.imprimirTablaPc();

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
  }*/

  async EnviarProduccion(): Promise<void> {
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

    console.log('[guardarProduccion] 💾 Guardando en BD:', body);

     try {
      const response = await this.http.post(url, body).toPromise();
      console.log('[EnviarProduccionPromise] Datos guardados exitosamente:', response);
    } catch (err) {
      console.error('[EnviarProduccionPromise] Error al guardar en BD:', err);
      
      // Manejar el error de forma segura
      const errorMessage = err instanceof Error 
        ? err.message 
        : String(err);
      
      throw new Error(`Error al guardar en la base de datos: ${errorMessage}`);
    }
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
      showLoaderOnConfirm: true,
      preConfirm: async () => {
        let impresionExitosa = false;

        try {
          // 🔥 PASO 1: IMPRIMIR (PC y Tablet usan ngrok)
          //console.log('[AlertaSwal] 🖨️ Iniciando proceso de impresión vía ngrok...');
          
          await this.imprimirTablaPC(); // Ahora se usa para todos los dispositivos
          
          impresionExitosa = true;
          console.log('[AlertaSwal] ✅ Impresión completada exitosamente');

        } catch (errorImpresion: any) {
          console.error('[AlertaSwal] ❌ Error en la impresión:', errorImpresion);

          const errorMessage = errorImpresion?.message || errorImpresion?.toString() || 'Error desconocido';

          Swal.showValidationMessage(
            `❌ Error de impresión: ${errorMessage}`
          );

          // NO continuar con el guardado
          return { success: false, printed: false };
        }

        // 🔥 PASO 2: SOLO SI LA IMPRESIÓN FUE EXITOSA, GUARDAR EN LA BD
        if (!impresionExitosa) {
          //console.log('[AlertaSwal] ⚠️ Impresión no exitosa, no se guardará en BD');
          return { success: false, printed: false };
        }

        try {
          //console.log('[AlertaSwal] 💾 Impresión exitosa, procediendo a guardar en BD...');
          //await this.EnviarProduccion();
          console.log('[AlertaSwal] ✅ Datos guardados en BD correctamente');

          return { success: true, printed: true };

        } catch (errorGuardado: any) {
          //console.error('[AlertaSwal] ❌ Error al guardar en BD:', errorGuardado);

          const errorMessage = errorGuardado?.message || errorGuardado?.toString() || 'Error desconocido';
          
          Swal.showValidationMessage(
            `⚠️ La impresión fue exitosa, pero hubo un error al guardar en la base de datos: ${errorMessage}`
          );

          return { success: false, printed: true }; // Impresión OK, guardado falló
        }
      },
      allowOutsideClick: () => !Swal.isLoading()
    }).then((result) => {
      if (result.isConfirmed && result.value?.success) {
        Swal.fire({
          icon: 'success',
          title: '¡Éxito!',
          text: 'Impresión y registro completados correctamente',
          timer: 2000,
          showConfirmButton: false
        });

        this.dialogRef.close({
          success: true,
          recargarPiezas: true,
          iddh: this.iddh,
          idmod: this.data.prenda?.idmod,
          tvalor: this.tvalor,
          tcol: this.data.talla?.columnas
        });
      } else if (result.isDismissed || (result.isConfirmed && !result.value?.success)) {
        //console.log('[AlertaSwal] Proceso cancelado o falló, diálogo permanece abierto');
      }
    });
  }

  async imprimirTablaPC(): Promise<void> {
  const tabla = document.querySelector('.swal-boleta-label') as HTMLElement;
  if (!tabla) throw new Error('No se encontró la tabla para imprimir.');

  console.log('[imprimirTablaPC] Generando imagen de la tabla...');

  const canvas = await html2canvas(tabla, {
    scale: 2,
    backgroundColor: '#fff'
  });

  const imgBase64 = canvas.toDataURL('image/png');
  console.log('[imprimirTablaPC] Imagen generada, enviando a servidor...');

  const NGROK_URL = 'https://january-multisonic-joan.ngrok-free.dev/print';
  
  console.log('[imprimirTablaPC] Intentando conectar a:', NGROK_URL);

  try {
    const response: any = await this.http.post(NGROK_URL, {
      base64: imgBase64,
      printer: "USB"
    }, {
      headers: {
        'ngrok-skip-browser-warning': 'true',
        'Content-Type': 'application/json'
      },
      observe: 'response', // 🔥 Observar respuesta completa
      responseType: 'json' // 🔥 Esperar JSON
    }).toPromise();

    console.log("[imprimirTablaPC] ✅ Status:", response.status);
    console.log("[imprimirTablaPC] ✅ Body:", response.body);

    // Validar respuesta exitosa
    if (response.status === 200 || response.status === 204) {
      if (response.body?.success === false) {
        throw new Error(response.body?.message || response.body?.error || 'Error del servidor');
      }
      console.log("[imprimirTablaPC] ✅ Impresión completada exitosamente");
      return;
    } else {
      throw new Error(`Status inesperado: ${response.status}`);
    }

  } catch (error: any) {
    console.error("[imprimirTablaPC] ❌ Error completo:", error);
    console.error("[imprimirTablaPC] ❌ Status:", error.status);
    console.error("[imprimirTablaPC] ❌ StatusText:", error.statusText);
    console.error("[imprimirTablaPC] ❌ Message:", error.message);
    console.error("[imprimirTablaPC] ❌ Error body:", error.error);

    let errorMsg = 'Error desconocido de conexión';

    // Si el status es 0 o null, hay problema de red/CORS
    if (error.status === 0 || error.status === null) {
      errorMsg = 'No se pudo conectar con el servidor de impresión.\n\n' +
                 '✅ Verifica:\n' +
                 '1. Backend Node.js corriendo en puerto 8000\n' +
                 '2. ngrok activo apuntando al puerto 8000\n' +
                 '3. URL de ngrok correcta\n' +
                 '4. Conexión a internet estable\n\n' +
                 `URL intentada: ${NGROK_URL}`;
    } else if (error.status === 404) {
      errorMsg = 'Endpoint /print no encontrado en el servidor.';
    } else if (error.status === 403) {
      errorMsg = 'Acceso denegado. Verifica permisos CORS.';
    } else if (error.status === 500) {
      errorMsg = `Error del servidor: ${error.error?.error || error.message}`;
    } else if (error.name === 'TimeoutError') {
      errorMsg = 'El servidor no respondió en 15 segundos.';
    } else {
      errorMsg = `Error ${error.status}: ${error.error?.message || error.message || error.statusText}`;
    }

    throw new Error(errorMsg);
  }
}
}



/*
  imprimirConRawBT(imgBase64: string) {
    const raw = imgBase64.replace("data:image/png;base64,", "");

    const url = "rawbt://print?base64=" + encodeURIComponent(raw);

    const a = document.createElement("a");
    a.href = url;
    a.click();
  }

  async imprimirTablaAndroid(): Promise<void> {
    const tabla = document.querySelector('.swal-boleta-label') as HTMLElement;

    if (!tabla) throw new Error('No se encontró la tabla.');

    const canvas = await html2canvas(tabla, {
      scale: 2,
      backgroundColor: '#fff'
    });

    const imgBase64 = canvas.toDataURL('image/png');

    // Imprimir con RawBT
    this.imprimirConRawBT(imgBase64);
  }*/
/*
async imprimirTablaPC(): Promise<void> {
    const tabla = document.querySelector('.swal-boleta-label') as HTMLElement;
    if (!tabla) throw new Error('No se encontró la tabla.');

    const canvas = await html2canvas(tabla, {
      scale: 2,
      backgroundColor: '#fff'
    });

    const imgBase64 = canvas.toDataURL('image/png');

    // 🔥 Usar siempre ngrok porque las subredes son diferentes
    const NGROK_URL = 'https://january-multisonic-joan.ngrok-free.dev/print';

    try {
      await this.http.post(NGROK_URL, {
        base64: imgBase64,
        printer: "USB"
      }).toPromise();

      console.log("✅ Impresión enviada correctamente");
    } catch (error) {
      console.error("❌ Error al conectar con el servidor de impresión:", error);
      throw new Error("No se pudo conectar con el servidor de impresión");
    }
  }
*/
/*
  AlertaSwal(): void {
    const fechaImpresion = this.fecha.replace('T', '<br>');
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
      preConfirm: async () => {
        try {
          //await this.EnviarProduccionPromise();

          console.log('[User Agent]', navigator.userAgent);
          console.log('[Plataforma]', navigator.platform);

          const isAndroid = /android/i.test(navigator.userAgent);
          console.log('[isAndroid]', isAndroid);

          if (isAndroid) {
            await this.imprimirTablaAndroid();   //  ANDROID → RAWBT
          } else {
            await this.imprimirTablaPC();        //  PC → IDPrint
          }

          return { success: true };
        } catch (error) {
          Swal.showValidationMessage(`Error: ${error}`);
          return { success: false };
        }
      },
      allowOutsideClick: () => !Swal.isLoading()
    }).then((result) => {
      if (result.isConfirmed && result.value?.success) {
        Swal.fire({
          icon: 'success',
          title: '¡Éxito!',
          text: 'Datos enviados e impresos correctamente',
          timer: 2000,
          showConfirmButton: false
        });

        this.dialogRef.close({
          success: true,
          recargarPiezas: true,
          iddh: this.iddh,
          idmod: this.data.prenda?.idmod,
          tvalor: this.tvalor,
          tcol: this.data.talla?.columnas
        });
      }
    });
  }
  */
/*
async imprimirTablaQZ(): Promise<void> {
  const tabla = document.querySelector('.swal-boleta-label') as HTMLElement;
  if (!tabla) {
    throw new Error('No se encontró la tabla para exportar.');
  }

  try {
    console.log("[imprimirTabla] Generando imagen de la tabla...");

    // Convertir tabla a imagen con configuración optimizada
    const canvas = await html2canvas(tabla, {
      scale: 2,
      backgroundColor: '#fff',
      logging: false,
      useCORS: true
    });

    const imgBase64 = canvas.toDataURL('image/png');
    console.log("[imprimirTabla] Imagen generada:", imgBase64.substring(0, 100) + '...');

    // Conectar QZ Tray
    console.log("[imprimirTabla] Conectando a QZ Tray...");
    await this.qzService.connect();
    console.log("[imprimirTabla] ✅ QZ Tray conectado");

    // Obtener impresoras disponibles
    const printers = await this.qzService.getPrinters();
    console.log("[imprimirTabla] Impresoras detectadas:", printers);

    // Seleccionar impresora Xprinter automáticamente
    const printerName = printers.find(p =>
      p.toLowerCase().includes("xp-420b") ||
      p.toLowerCase().includes("xprinter")
    ) ?? printers[0];

    if (!printerName) {
      throw new Error('No se encontró ninguna impresora disponible.');
    }

    console.log("[imprimirTabla] 🖨️ Impresora seleccionada:", printerName);

    // Imprimir
    await this.qzService.printImage(printerName, imgBase64);
    console.log("[imprimirTabla] ✅ Impresión completada exitosamente");

  } catch (error) {
    console.error("[imprimirTabla] ❌ Error al imprimir:", error);

    // Mostrar error al usuario
    Swal.fire({
      icon: 'error',
      title: 'Error de Impresión',
      text: `No se pudo imprimir: ${error}`,
      confirmButtonText: 'Entendido'
    });

    throw error;
  }
}*/
/*
  async imprimirTablaWebUsb() {
    if (document.querySelector('meta[http-equiv="Content-Security-Policy"]')) {
      console.log('[CSP] Meta Content-Security-Policy detectada:', document.querySelector('meta[http-equiv="Content-Security-Policy"]')?.getAttribute('content'));
    } else {
      console.log('[CSP] No se detectó meta Content-Security-Policy.');
    }

    if (!this.webusbService.isSupported()) {
      console.warn('[WebUSB] El navegador no soporta WebUSB.');
      return;
    } else {
      console.log('[WebUSB] El navegador soporta WebUSB.');
    }

    const tabla = document.querySelector('.swal-boleta-label') as HTMLElement;
    if (!tabla) {
      console.error('[imprimirTablaWebUsb] No se encontró la tabla para exportar.');
      return;
    }

    try {
      const canvas = await html2canvas(tabla, { scale: 2, backgroundColor: '#fff' });
      const imgBase64 = canvas.toDataURL('image/png');
      console.log('[imprimirTablaWebUsb] Imagen generada:', imgBase64.substring(0, 50));

      const VENDOR_ID = 0x2D37;

      if (!this.usbDevice) {
        this.usbDevice = await this.webusbService.requestDevice(VENDOR_ID);
      }

      if (!this.usbDevice) {
        console.error('[imprimirTablaWebUsb] Usuario no seleccionó dispositivo WebUSB.');
        return;
      }

      if ((this.usbDevice as any).opened) {
        console.log('[imprimirTablaWebUsb] El dispositivo ya está abierto.');
      } else {
        try {
          await this.webusbService.connectDevice(this.usbDevice);
          console.log('[imprimirTablaWebUsb] Dispositivo USB abierto correctamente.');
        } catch (err: any) {
          console.error('[imprimirTablaWebUsb] Error al conectar dispositivo:', err);
          this.usbDevice = null;
          Swal.fire({
            icon: 'error',
            title: 'Acceso denegado a la impresora',
            text: 'La impresora está bloqueada por otra aplicación, pestaña o driver. Cierra otras apps, desconecta y vuelve a conectar la impresora, y recarga la página.'
          });
          return;
        }
      }

      if (!this.usbDevice) {
        console.error('[imprimirTablaWebUsb] Usuario no seleccionó dispositivo WebUSB.');
        return;
      } else {
        console.log('[imprimirTablaWebUsb] Dispositivo USB seleccionado:', this.usbDevice.productName, this.usbDevice.manufacturerName, this.usbDevice.serialNumber);
      }

      try {
        await this.webusbService.connectDevice(this.usbDevice);
        console.log('[imprimirTablaWebUsb] Dispositivo USB abierto correctamente.');
      } catch (err: any) {
        console.error('[imprimirTablaWebUsb] Error al conectar dispositivo:', err);
        this.usbDevice = null;
        return;
      }

    } catch (err) {
      console.error('[imprimirTablaWebUsb] Error:', err);
      try { await this.webusbService.closeDevice(); } catch {  }
    }
  }*/
/*
  async imprimirTablaQZ(dialogRef?: MatDialogRef<DialogPieza>) {
    const tabla = document.querySelector('.swal-boleta-label') as HTMLElement;
    if (!tabla) {
      console.error('[imprimirTabla] No se encontró la tabla para exportar.');
      return;
    }
    try {
      //Convertir tabla a imagen
      const canvas = await html2canvas(tabla, { scale: 2, backgroundColor: '#fff' });
      const imgBase64 = canvas.toDataURL('image/png');
      console.log("[imprimirTabla] Imagen generada", imgBase64.substring(0, 50));

      //Conectar QZ Tray
      await this.qzService.connect();
      console.log("[imprimirTabla] QZ Tray conectado");

      //Obtener impresoras disponibles
      const printers = await this.qzService.getPrinters();
      console.log("[imprimirTabla] Impresoras detectadas:", printers);

      //Seleccionar impresora automáticamente
      const printerName =
        printers.find(p =>
          p.toLowerCase().includes("xp") ||
          p.toLowerCase().includes("xprinter") ||
          p.toLowerCase().includes("420")
        ) ?? printers[0];
      console.log("[imprimirTabla] Impresora seleccionada:", printerName);

      //Imprimir usando el servicio (no usar qz directamente)
      await this.qzService.printImage(printerName, imgBase64);

      console.log("[imprimirTabla] Impresión completada");

      // dialogRef?.close(); // si quieres cerrar el diálogo después de imprimir

    } catch (err) {
      console.error("[imprimirTabla] Error:", err);
    }
  }*/
/*
  async imprimirTablaWebUsb() {
    if (document.querySelector('meta[http-equiv="Content-Security-Policy"]')) {
      console.log('[CSP] Meta Content-Security-Policy detectada:', document.querySelector('meta[http-equiv="Content-Security-Policy"]')?.getAttribute('content'));
    } else {
      console.log('[CSP] No se detectó meta Content-Security-Policy.');
    }

    if (!this.webusbService.isSupported()) {
      console.warn('[WebUSB] El navegador no soporta WebUSB.');
      return;
    } else {
      console.log('[WebUSB] El navegador soporta WebUSB.');
    }

    const tabla = document.querySelector('.swal-boleta-label') as HTMLElement;
    if (!tabla) {
      console.error('[imprimirTablaWebUsb] No se encontró la tabla para exportar.');
      return;
    }

    try {
      const canvas = await html2canvas(tabla, { scale: 2, backgroundColor: '#fff' });
      const imgBase64 = canvas.toDataURL('image/png');
      console.log('[imprimirTablaWebUsb] Imagen generada:', imgBase64.substring(0, 50));

      const VENDOR_ID = 0x2D37;

      if (!this.usbDevice) {
        this.usbDevice = await this.webusbService.requestDevice(VENDOR_ID);
      }

      if (!this.usbDevice) {
        console.error('[imprimirTablaWebUsb] Usuario no seleccionó dispositivo WebUSB.');
        return;
      }

      if ((this.usbDevice as any).opened) {
        console.log('[imprimirTablaWebUsb] El dispositivo ya está abierto.');
      } else {
        try {
          await this.webusbService.connectDevice(this.usbDevice);
          console.log('[imprimirTablaWebUsb] Dispositivo USB abierto correctamente.');
        } catch (err: any) {
          console.error('[imprimirTablaWebUsb] Error al conectar dispositivo:', err);
          this.usbDevice = null;
          Swal.fire({
            icon: 'error',
            title: 'Acceso denegado a la impresora',
            text: 'La impresora está bloqueada por otra aplicación, pestaña o driver. Cierra otras apps, desconecta y vuelve a conectar la impresora, y recarga la página.'
          });
          return;
        }
      }

      if (!this.usbDevice) {
        console.error('[imprimirTablaWebUsb] Usuario no seleccionó dispositivo WebUSB.');
        return;
      } else {
        console.log('[imprimirTablaWebUsb] Dispositivo USB seleccionado:', this.usbDevice.productName, this.usbDevice.manufacturerName, this.usbDevice.serialNumber);
      }

      try {
        await this.webusbService.connectDevice(this.usbDevice);
        console.log('[imprimirTablaWebUsb] Dispositivo USB abierto correctamente.');
      } catch (err: any) {
        console.error('[imprimirTablaWebUsb] Error al conectar dispositivo:', err);
        this.usbDevice = null;
        return;
      }

    } catch (err) {
      console.error('[imprimirTablaWebUsb] Error:', err);
      try { await this.webusbService.closeDevice(); } catch {  }
    }
  }
  */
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
/*
async imprimirTablaWebUsb() {
  const tabla = document.querySelector('.swal-boleta-label') as HTMLElement;
  if (!tabla) return;

  const canvas = await html2canvas(tabla, { scale: 2, backgroundColor: '#fff' });
  const imgDataUrl = canvas.toDataURL('image/png');

  await this.webusbService.requestDevice(0x2D37, 0x83D7);

  const encoder = EscPosEncoder(); 
  encoder.initialize();
  encoder.image(imgDataUrl);
  encoder.cut();

  const bytes = encoder.encode();
  await this.webusbService.sendData(bytes);

  console.log('Impresión completada');
}*/

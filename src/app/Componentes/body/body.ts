import { Component, SimpleChanges, Input, ChangeDetectorRef } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { DialogPieza } from '../dialog-pieza/dialog-pieza';
import { CacheService } from '../../cache-service';
import { environment } from '../../../environments/environment.local';
import { envImg } from '../../../environments/environment.img';
import { envExcel } from '../../../environments/environment.excel';

@Component({
  selector: 'app-body',
  imports: [RouterModule, MatIconModule, CommonModule, MatCardModule, MatButtonModule],
  standalone: true,
  templateUrl: './body.html',
  styleUrl: './body.css',
})

export class Body {
  @Input() maquina: string = '';
  prendaSeleccionada: any = null;
  botonDespachoSeleccionado: number | null = null;

  tallasList: { cantidad: number, columnas: string, nombre: string }[] = [];
  despachosList: any[] = [];
  dataList: any[] = [];

  piezasListAll: any[] = [];
  piezasList: { pieza: string; cantidad: number; cantidadDespacho?: number }[] = [];
  activePiezaButton: number = -1;

  filteredPrendas: any[] = [];
  selectedPrenda: any = null;
  mostrarBotonesExtra: boolean = false;
  botonesExtra: number[] = [];
  mostrarBotones16: boolean = false;
  selectedMachine: string = '';
  botonSeleccionado: number | null = null;
  activeExtraButton: number = -1;
  activeBelowButton: number = -1;
  activeRightButton: number = -1;
  abrirModal: Boolean = false;
  imageBasePath = envImg.imageBasePath;
  modelImages: { [idmod: string]: string } = {};
  private imageCache = new Map<string, string>();

  constructor(private http: HttpClient, private cd: ChangeDetectorRef, private dialog: MatDialog, private cache: CacheService) { }

  /*
  constructor(private http: HttpClient, private cd: ChangeDetectorRef, private dialog: MatDialog, private cache: CacheService) {
    this.dataList = [
      { idmod: '001', op: 'A01', maq: '930', desc: 'Prenda Azul', mod: 'Estilo Marino', prog: 'Yackie Charles' },
      { idmod: '002', op: 'B02', maq: '502', desc: 'Prenda Roja', mod: 'Pasión Escarlata', prog: 'Yackie Charles' },
      { idmod: '003', op: 'C03', maq: '933HP', desc: 'Prenda Verde', mod: 'Bosque Vivo', prog: 'Edgar' },
      { idmod: '004', op: 'D04', maq: '930', desc: 'Prenda Amarilla', mod: 'Sol Dorado', prog: 'Yackie Charles' },
      { idmod: '005', op: 'E05', maq: '502', desc: 'Prenda Negra', mod: 'Noche Eterna', prog: 'Edgar' },
      { idmod: '006', op: 'F06', maq: '933HP', desc: 'Prenda Blanca', mod: 'Invierno Puro', prog: 'Yackie Charles' },
      { idmod: '007', op: 'G07', maq: '930', desc: 'Prenda Celeste', mod: 'Cielo Claro', prog: 'Edgar' },
      { idmod: '008', op: 'H08', maq: '502', desc: 'Prenda Rosa', mod: 'Sueño Floral', prog: 'Yackie Charles' },
      { idmod: '009', op: 'I09', maq: '933HP', desc: 'Prenda Naranja', mod: 'Atardecer Cálido', prog: 'Edgar' },
      { idmod: '010', op: 'J10', maq: '930', desc: 'Prenda Lila', mod: 'Bruma Violeta', prog: 'Yackie Charles' },
      { idmod: '011', op: 'K11', maq: '502', desc: 'Prenda Marrón', mod: 'Tierra Noble', prog: 'Edgar' },
      { idmod: '012', op: 'L12', maq: '933HP', desc: 'Prenda Gris', mod: 'Acero Urbano', prog: 'Yackie Charles' }
    ];

    this.despachosList = [
      { idmod: '001', op: '741', t1: 3, t2: 17, t3: 28, t4: 9, t5: 2, t6: 12 },
      { idmod: '001', op: '147', t1: 12, t2: 8, t3: 24, t4: 5 },
      { idmod: '001', op: '852', t1: 6, t2: 21, t3: 2, t4: 19, t5: 30, t6: 11, t7: 7, t8: 26, t9: 10, t10: 23, t11: 8 },
      { idmod: '001', op: '258', t1: 26, t2: 9, t3: 4 },
      { idmod: '001', op: '963', t1: 18, t2: 1, t3: 29, t4: 22, t5: 10 },
      { idmod: '001', op: '369', t1: 13, t2: 25, t3: 7, t4: 16, t5: 3, t6: 20 },


      { idmod: '002', op: 'B02', t1: 0, t2: 8, t3: 3 },
      { idmod: '003', op: 'C03', t1: 2, t2: 0, t3: 6 },
    ];

    this.piezasListAll = [
      {
        idmod: '001', op: '741', tval: 't1', piezas: [
          { nombre: 'P1', cantidad: 10 },
          { nombre: 'P2', cantidad: 5 },
          { nombre: 'P3', cantidad: 2 },
          { nombre: 'P4', cantidad: 12 },
          { nombre: 'P5', cantidad: 7 },
          { nombre: 'P6', cantidad: 9 },
          { nombre: 'P7', cantidad: 15 },
          { nombre: 'P8', cantidad: 3 },
          { nombre: 'P9', cantidad: 11 },
          { nombre: 'P10', cantidad: 8 },
          { nombre: 'P11', cantidad: 6 },
          { nombre: 'P12', cantidad: 13 },
          { nombre: 'P13', cantidad: 4 },
          { nombre: 'P14', cantidad: 16 },
          { nombre: 'P15', cantidad: 14 },
          { nombre: 'P16', cantidad: 1 },
        ]
      },
      {
        idmod: '001', op: '741', tval: 't2', piezas: [
          { nombre: 'P1', cantidad: 4 },
          { nombre: 'P2', cantidad: 9 },
          { nombre: 'P3', cantidad: 11 },
          { nombre: 'P4', cantidad: 6 },
          { nombre: 'P5', cantidad: 15 },
          { nombre: 'P6', cantidad: 3 },
        ]
      },
      {
        idmod: '001', op: '852', tval: 't6', piezas: [
          { nombre: 'P1', cantidad: 8 },
          { nombre: 'P2', cantidad: 14 },
          { nombre: 'P3', cantidad: 6 },
          { nombre: 'P4', cantidad: 2 },
          { nombre: 'P5', cantidad: 10 },
          { nombre: 'P6', cantidad: 12 },
          { nombre: 'P7', cantidad: 9 },
          { nombre: 'P8', cantidad: 3 },
          { nombre: 'P9', cantidad: 11 },
          { nombre: 'P10', cantidad: 8 },
          { nombre: 'P11', cantidad: 6 },
          { nombre: 'P12', cantidad: 13 },
          { nombre: 'P13', cantidad: 4 },
          { nombre: 'P14', cantidad: 16 },
          { nombre: 'P15', cantidad: 14 },
          { nombre: 'P16', cantidad: 1 },
        ]
      },
      {
        idmod: '001', op: '369', tval: 't3', piezas: [
          { nombre: 'P1', cantidad: 7 },
          { nombre: 'P2', cantidad: 8 },
          { nombre: 'P3', cantidad: 4 },
          { nombre: 'P4', cantidad: 9 },
          { nombre: 'P5', cantidad: 5 },
          { nombre: 'P6', cantidad: 3 },
          { nombre: 'P7', cantidad: 11 },
          { nombre: 'P8', cantidad: 6 },
        ]
      },
    ];

    this.botonesExtra = Array.from({ length: 11 }, (_, i) => i + 1);

    if (this.maquina) {
      this.filtrarPorMaquina(this.maquina);
    } else {
      this.filteredPrendas = this.dataList;
    }
  }*/

  // ==============================================================================================================================================================================================================================================
  // ===== CICLOS DE VIDA =========================================================================================================================================================================================================================
  // ==============================================================================================================================================================================================================================================

  ngOnChanges(changes: SimpleChanges) {
    if (changes['maquina'] && this.maquina) {
      this.ObtenerMaquina(this.maquina);
    }

    if (changes['maquina'] && this.maquina === '') {
      //console.log('[Body] Volver a las cards.');
      this.resetCards();  // reset de cards
    }
  }

  resetCards() {
    this.selectedPrenda = null;
    this.despachosList = [];
    this.tallasList = [];
    this.botonSeleccionado = null;
    this.mostrarBotonesExtra = false;
    this.mostrarBotones16 = false;
    this.piezasList = [];
    this.mostrarBotones16 = false;
  }

  // ==============================================================================================================================================================================================================================================
  // ===== APIS =====================================================================================================================================================================================================================
  // ==============================================================================================================================================================================================================================================

  ObtenerMaquina(maq: any) {
    const maqStr = (maq ?? '').toString().trim();
    if (!maqStr) {
      console.warn('[ObtenerMaquina] Máquina vacía, no se realizará la llamada.');
      return;
    }

    const cacheKey = `maquina_${maqStr}`;
    const cached = this.cache.get<any[]>(cacheKey);
    if (cached) {
      //console.log(`[Cache] Maquina "${maqStr}" obtenida del caché`);
      this.dataList = cached;
      this.filtrarPorMaquina(maqStr);
      return;
    }

    const url = `${environment.apiUrl}/gantt/modelo?maq=${maqStr}`;
    this.http.get<any[]>(url).subscribe({
      next: (result) => {
        this.dataList = result;
        this.cache.set(cacheKey, result);
        this.filtrarPorMaquina(maqStr);
      }
    });
  }

  ObtenerDespachos(idmod: string, op: string) {
    const cacheKey = `despacho_${idmod}_${op}`;
    const cached = this.cache.get<any[]>(cacheKey);
    if (cached) {
      console.log(`[Cache] Despachos ${idmod}-${op} desde caché`);
      this.despachosList = cached;
      return;
    }

    const url = `${environment.apiUrl}/despacho/App?idmod=${idmod}&op=${op}`;

    this.http.get<any[]>(url).subscribe({
      next: (result) => {
        this.despachosList = result;
      },
      error: (err) => {
        console.error('[ObtenerDespachos] Error al obtener despachos:', err);
      },
    });
  }

  ObtenerTalla(tll: string) {
    //console.log('[verTalla] Talla seleccionada:', this.tallasList);
    const cacheKey = `talla_${tll}`;
    const cached = this.cache.get<any>(cacheKey);
    if (cached) {
      //console.log(`[Cache] Tallas para ${tll} desde caché`);
      this.tallasList = this.mapTallas(cached, tll);
      return;
    }

    const url = `${environment.apiUrl}/talla/talla?talla=${tll}`;
    this.http.get<any>(url).subscribe({
      next: (result) => {
        if (!result) {
          console.warn(`[ObtenerTalla] La API devolvió undefined para ${tll}`);
          return;
        }
        this.cache.set(cacheKey, result);
        this.tallasList = this.mapTallas(result, tll);
        //console.log('[verTalla] Talla seleccionada:', this.tallasList);
      },
      error: (err) => console.error('[ObtenerTalla] Error al obtener Tallas:', err),
    });
  }

  private mapTallas(result: any, talla: string) {
    if (!result || !result[0]) {
      console.warn(`[mapTallas] No se encontró configuración de tallas para "${talla}".`);
      return this.tallasList;
    }

    const tallaData = result[0]; // tomamos el objeto dentro del array

    return this.tallasList.map(t => {
      const nombreNuevo = tallaData[t.columnas] ?? t.columnas; // si no hay valor, usamos la columna
      //console.log(`[mapTallas] columna: ${t.columnas}, nombre: ${nombreNuevo}`);
      return {
        ...t,
        nombre: nombreNuevo
      };
    });
  }

  ObtenerPiezas(iddh: string, idmod: string, tval: string) {
    console.log('[verPezas] Pieza seleccionada:', this.piezasList);
    const cacheKey = `pieza_${tval}`;
    const cached = this.cache.get<any[]>(cacheKey);
    if (cached) {
      console.log(`[Cache] Piezas ${iddh}-${idmod}-${tval} desde caché`);
      this.piezasList = cached;
      this.mostrarBotonesExtra = true;
      this.activePiezaButton = -1;
      return;
    }

    const url = `${environment.apiUrl}/production/pieza?iddh=${iddh}&idmod=${idmod}&tval=${tval}`;
    console.log('[ObtenerPiezas] URL a consumir:', url);

    this.http.get<any[]>(url).subscribe({
      next: (result) => {

        // Guardamos la lista completa por si la necesitamos
        this.piezasListAll = result;

        // Mapear a la estructura { piezas, cantidad }
        this.piezasList = result.map(p => {
          const pieza = p.pieza || p.nombre || 'N/A';
          const cantidad = p.cantidad || p.cnt || 0;
          return { pieza, cantidad };
        });

        this.mostrarBotonesExtra = true;
        this.activePiezaButton = -1;
      },
      error: (err) => console.error('[ObtenerPiezas] Error al obtener piezas:', err),
    });
  }

  // OBTENER CANTIDADES RESTAR CNT DE GET 
  ObtenerCantidades(despacho: any, tcol: string, callback: (data: { cantidadDespacho: number, piezas: any[] }) => void) {
    const cantidadDespacho = despacho[tcol] || 0;
    const url = `${environment.apiUrl}/production/pieza?iddh=${despacho.iddh}&idmod=${despacho.idmod}&talla=${tcol}`;
    this.http.get<any[]>(url).subscribe({
      next: (piezas: any[]) => {
        const piezasActualizadas = piezas.map(p => {
          const cantidadCalculada = Math.max(cantidadDespacho - (p.cnt || 0), 0);
          return {
            ...p,
            cantidad: cantidadCalculada
          };
        });
        callback({ cantidadDespacho, piezas: piezasActualizadas });
      },
      error: (err: any) => {
        console.error('[ObtenerCantidades] Error al obtener piezas:', err);
        callback({ cantidadDespacho, piezas: [] });
      }
    });
  }

  ObtenerCantidadRestanteDespacho(
    callback: (data: { cantidadesRestantes: any[] }) => void
  ) {
    if (this.botonSeleccionado === null) {
      console.warn('[ObtenerCantidadRestanteDespacho] No hay despacho seleccionado');
      callback({ cantidadesRestantes: [] });
      return;
    }

    const despacho = this.despachosList[this.botonSeleccionado];
    const urlProduccion = `${environment.apiUrl}/production/tejido?iddh=${despacho.iddh}&area=TEJIDO&tipo=PRENDAS`;

    this.http.get<any[]>(urlProduccion).subscribe({
      next: (producciones: any[]) => {
        const resultados: { columna: string; cantidadOriginal: number; cntTotal: number; cantidadRestante: number }[] = [];

        // Recorremos todas las columnas t1...t11
        for (let i = 1; i <= 11; i++) {
          const col = `t${i}`;
          const cantidadOriginal = despacho[col] || 0;

          // Filtrar producciones con el mismo tvalor
          const produccionesFiltradas = producciones.filter(p => p.tvalor === i);
          const cntTotal = produccionesFiltradas.reduce((sum, p) => sum + (p.cnt || 0), 0);
          const cantidadRestante = Math.max(cantidadOriginal - cntTotal, 0);

          resultados.push({ columna: col, cantidadOriginal, cntTotal, cantidadRestante });

          if (cantidadOriginal > 0) {
            //console.log(`[ObtenerCantidadRestanteDespacho] ${col} → Original: ${cantidadOriginal}, cnt total: ${cntTotal}, Restante: ${cantidadRestante}`);
          }
        }

        callback({ cantidadesRestantes: resultados });
      },
      error: (err) => {
        console.error('[ObtenerCantidadRestanteDespacho] Error al obtener producciones:', err);
        callback({ cantidadesRestantes: [] });
      }
    });
  }

  getModelImageUrl(prenda: any): string {
    const url = `${envImg.apiUrl}${envImg.imageBasePath}${prenda.mod}/${prenda.mod}.png`;
    if (this.imageCache.has(url)) {
      return this.imageCache.get(url)!;
    }
    return url;
  }

  onImgError(event: Event) {
    const target = event.target as HTMLImageElement;
    this.imageCache.set(target.src, 'notfound.png');
    target.src = 'notfound.png';
  }

  descargarExcel() {
    if (!this.selectedPrenda) {
      console.warn('[descargarExcel] No hay prenda seleccionada');
      return;
    }

    const mod = this.selectedPrenda.mod;
    if (!mod) {
      console.error('[descargarExcel] El modelo (mod) está vacío o no definido');
      return;
    }

    // Usa un endpoint de tu API en lugar de acceso directo
    const url = `${environment.apiUrl}/api/descargar-excel/${mod}`;

    console.log('[descargarExcel] Modelo seleccionado:', mod);
    console.log('[descargarExcel] URL construida:', url);
    console.log('[descargarExcel] Intentando descargar archivo...');

    // Descarga usando fetch para manejar errores
    fetch(url)
      .then(response => {
        console.log('[descargarExcel] Response status:', response.status);
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        return response.blob();
      })
      .then(blob => {
        console.log('[descargarExcel] Blob recibido, tamaño:', blob.size);
        const link = document.createElement('a');
        link.href = window.URL.createObjectURL(blob);
        link.download = `${mod}.xlsx`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(link.href);
        console.log('[descargarExcel] Descarga iniciada correctamente');
      })
      .catch(error => {
        console.error('[descargarExcel] Error al descargar:', error);
        alert(`No se pudo descargar el archivo para el modelo ${mod}. Verifique que el archivo existe en el servidor.`);
      });
  }

  // ==============================================================================================================================================================================================================================================
  // ===== FUNCIONES ==============================================================================================================================================================================================================================
  // ==============================================================================================================================================================================================================================================

  actualizarPiezas(despacho: any, piezas: any[], columnaSeleccionada: string) {
    if (!despacho || !columnaSeleccionada) {
      this.piezasList = [];
      return;
    }
    const piezasFiltradas = piezas.filter(p => p.iddh === despacho.iddh && p.talla === columnaSeleccionada);

    this.piezasList = piezasFiltradas.map(p => {
      const totalUsado = piezasFiltradas
        .filter(x => x.pieza === p.pieza)
        .reduce((sum, x) => sum + (x.cnt || 0), 0);

      const cantidadOriginal = despacho[columnaSeleccionada] || 0;

      return {
        ...p,
        cantidad: cantidadOriginal - totalUsado
      };
    });
  }

  filtrarPorMaquina(tipo: string) {
    const tipoStr = tipo.toString().trim().toLowerCase();
    this.filteredPrendas = this.dataList.filter(item => {
      const itemMaqStr = item.maq?.toString().trim().toLowerCase();
      return itemMaqStr === tipoStr;
    });
    this.cerrarDetalles();
    //console.log('Prendas filtradas:', this.filteredPrendas);
  }

  seleccionarDespacho(despacho: any, index: number) {
    if (this.botonSeleccionado === index) {
      // Punto de control: despacho repetido, se resetea
      this.botonSeleccionado = null;
      this.mostrarBotonesExtra = false;
      this.mostrarBotones16 = false;
      this.tallasList = [];
      this.piezasList = [];
      this.activeExtraButton = -1;
      this.activePiezaButton = -1;
      return;
    }
    const tempTallas: { cantidad: number; columnas: string; nombre: string }[] = [];
    for (let i = 1; i <= 11; i++) {
      const col = `t${i}`;
      const cantidad = despacho[col];
      if (cantidad && cantidad !== 0) {
        tempTallas.push({ cantidad, columnas: col, nombre: col });
      }
    }
    this.tallasList = tempTallas;
    this.botonSeleccionado = index;
    this.mostrarBotonesExtra = tempTallas.length > 0;
    this.mostrarBotones16 = false;
    this.activeExtraButton = -1;
    this.piezasList = [];
    this.activePiezaButton = -1;

    if (!despacho.tll) {
      //console.warn('[seleccionarDespacho] El despacho no tiene tll');
      return;
    }
    this.ObtenerTalla(despacho.tll);

    this.ObtenerCantidadRestanteDespacho(({ cantidadesRestantes }) => {
      //console.log('[seleccionarDespacho] Resultados de todas las tallas:', cantidadesRestantes);

      // Opcional: actualizar la lista de tallas con los valores restantes
      this.tallasList.forEach(t => {
        const resultado = cantidadesRestantes.find(r => r.columna === t.columnas);
        if (resultado) {
          t.cantidad = resultado.cantidadRestante;
        }
      });
    });
  }

  seleccionarTalla(talla: any, index: number) {
    this.activeExtraButton = index;

    if (this.botonSeleccionado !== null) {
      const despacho = this.despachosList[this.botonSeleccionado];
      const tcol = this.tallasList[this.activeExtraButton].columnas;

      this.ObtenerCantidades(despacho, tcol, ({ cantidadDespacho, piezas }) => {
        const piezasActualizadas = piezas.map(p => ({
          ...p,
          cantidad: Math.max(cantidadDespacho - (p.cnt || 0), 0)
        }));


        this.piezasList = piezasActualizadas;
      });
    } else {
      console.warn('[seleccionarTalla] No hay despacho seleccionado.');
    }
  }

  // =======================================================================================================================
  // ===== Body Detalles =================================================================================================
  // =======================================================================================================================

  verDetalles(prenda: any) {
    //console.log('[verDetalles] Prenda seleccionada:', prenda);
    this.selectedPrenda = prenda;
    this.mostrarBotonesExtra = false;
    this.mostrarBotones16 = false;

    // Punto de control: filtrando despachos (modo local o temporal)
    this.despachosList = this.despachosList.filter(d => d.idmod === prenda.idmod);

    if (prenda.idmod && prenda.op) {
      //console.log('[verDetalles] Prenda válida, lista para solicitar despachos.');
      this.ObtenerDespachos(prenda.idmod, prenda.op); //Descomentar esta seccion para pbtener depsacho (prueba) 
    } else {
      //console.warn('[verDetalles] La prenda seleccionada no contiene idmod u op:', prenda);
    }
  }

  cerrarDetalles() {
    this.selectedPrenda = null;
    this.mostrarBotonesExtra = false;
    this.botonSeleccionado = null;
    this.tallasList = [];
    this.despachosList = [];
    this.piezasList = [];
    this.mostrarBotones16 = false;
  }

  // ===== Botones Grid 11 ===============================================================================================
  toggleBotonesExtra(index: number) {
    if (this.botonSeleccionado === index && this.mostrarBotonesExtra) {
      this.mostrarBotonesExtra = false;
      this.mostrarBotones16 = false;
      this.botonSeleccionado = null;
    } else {
      this.botonSeleccionado = index;
      this.mostrarBotonesExtra = true;
      this.mostrarBotones16 = false;
    }
  }

  // ===== Botones Abajo 16 ==============================================================================================
  mostrarBotonesPiezas(index?: number) {
    if (this.mostrarBotones16) {
      this.mostrarBotones16 = false;
    } else {
      this.mostrarBotones16 = true;
    }
  }

  abrirDialog(pieza: any) {

    const sidebarUser = this.cache.get<any>('sidebarUser');
    const usuario = sidebarUser?.userId ?? 0;
    const userName = sidebarUser?.userName ?? '';
    const idmaq = sidebarUser?.maqId ?? null;

    const despacho = this.botonSeleccionado !== null
      ? this.despachosList[this.botonSeleccionado]
      : null;

    const talla = this.activeExtraButton !== -1
      ? this.tallasList[this.activeExtraButton]
      : null;

    const turno = new Date().getHours() < 15 ? 480 : 720;

    // Fecha y hora local exacta en formato ISO (sin zona UTC)
    const ahora = new Date();
    const año = ahora.getFullYear();
    const mes = String(ahora.getMonth() + 1).padStart(2, '0');
    const dia = String(ahora.getDate()).padStart(2, '0');
    const horas = String(ahora.getHours()).padStart(2, '0');
    const minutos = String(ahora.getMinutes()).padStart(2, '0');
    const segundos = String(ahora.getSeconds()).padStart(2, '0');
    const fecha = `${año}-${mes}-${dia}T${horas}:${minutos}:${segundos}`;


    this.ObtenerCantidadRestanteDespacho(({ cantidadesRestantes }) => {
      const tallaColumna = talla?.columnas || '';
      const tvalor = parseInt(tallaColumna.replace('t', '')) || 0;
      const cantidadRestante = cantidadesRestantes.find(r => r.columna === tallaColumna);
      const dialogRef = this.dialog.open(DialogPieza, {
        width: 'auto',
        height: 'auto',
        maxWidth: '90vw',
        data: {
          pieza: {
            nombre: pieza.pieza,
            cantidad: pieza.cantidad,
            tiempo: pieza.tiempo
          },
          prenda: despacho ? {
            mod: despacho.mod,
            prog: this.selectedPrenda?.prog ?? despacho.prog ?? '',
            tej: this.selectedPrenda?.tej ?? despacho.tej ?? '',
            tit: this.selectedPrenda?.tit ?? despacho.tit ?? '',
            iddh: despacho.iddh,
            idmod: despacho.idmod,
            op: despacho.op,
            cli: despacho.cli,
            col: despacho.col,
            desp: despacho.desp
          } : null,
          talla: talla,
          usuario: usuario,
          userName: userName,
          idmaq: idmaq,
          turno: turno,
          fecha: fecha,
          estado: "TEJIDO",

          tvalor: tvalor,
          cantidadRestante: cantidadRestante
        }
      }
      );
    });
  }
}

/*
ObtenerPiezas(iddh: string, idmod: string, tval: string) {
    const cacheKey = `pieza_${iddh}_${idmod}_${tval}`;
    const cached = this.cache.get<any[]>(cacheKey);
    if (cached) {
      console.log(`[Cache] Piezas ${iddh}-${idmod}-${tval} desde caché`);
      this.piezasList = cached;
      this.mostrarBotonesExtra = true;
      this.activePiezaButton = -1;
      return;
    }

    const url = `https://192.168.2.119:8080/api/production/pieza?iddh=${iddh}&idmod=${idmod}&tval=${tval}`;
    console.log('[ObtenerPiezas] URL a consumir:', url);

    this.http.get<any[]>(url).subscribe({
      next: (result) => {

        // Guardamos la lista completa por si la necesitamos
        this.piezasListAll = result;

        // Mapear a la estructura { piezas, cantidad }
        this.piezasList = result.map(p => {
          const pieza = p.pieza || p.nombre || 'N/A';
          const cantidad = p.cantidad || p.cnt || 0;
          return { pieza, cantidad };
        });

        this.mostrarBotonesExtra = true;
        this.activePiezaButton = -1;
      },
      error: (err) => console.error('[ObtenerPiezas] Error al obtener piezas:', err),
    });
  }
*/

/*
seleccionarDespacho(despacho: any, index: number) {
    const tempTallas: Array<{ cantidad: number, talla: string }> = [];
    for (let i = 1; i <= 11; i++) {
      const col = `t${i}`;
      if (despacho[col] && despacho[col] !== 0) {
        tempTallas.push({ cantidad: despacho[col], talla: despacho.tll });
      }
    }

    this.tallasList = tempTallas;
    this.botonSeleccionado = index;
    this.mostrarBotonesExtra = true;
    this.activeExtraButton = -1;

    console.log('Tallas a mostrar:', this.tallasList);

    this.cd.detectChanges(); 
  }
*/

/*
  constructor(private http: HttpClient, private cd: ChangeDetectorRef, private dialog: MatDialog) {
    this.dataList = [
      { idmod: '001', op: 'A01', maq: '930', desc: 'Prenda Azul', mod: 'Estilo Marino', prog: 'Yackie Charles' },
      { idmod: '002', op: 'B02', maq: '502', desc: 'Prenda Roja', mod: 'Pasión Escarlata', prog: 'Yackie Charles' },
      { idmod: '003', op: 'C03', maq: '933HP', desc: 'Prenda Verde', mod: 'Bosque Vivo', prog: 'Edgar' },
      { idmod: '004', op: 'D04', maq: '930', desc: 'Prenda Amarilla', mod: 'Sol Dorado', prog: 'Yackie Charles' },
      { idmod: '005', op: 'E05', maq: '502', desc: 'Prenda Negra', mod: 'Noche Eterna', prog: 'Edgar' },
      { idmod: '006', op: 'F06', maq: '933HP', desc: 'Prenda Blanca', mod: 'Invierno Puro', prog: 'Yackie Charles' },
      { idmod: '007', op: 'G07', maq: '930', desc: 'Prenda Celeste', mod: 'Cielo Claro', prog: 'Edgar' },
      { idmod: '008', op: 'H08', maq: '502', desc: 'Prenda Rosa', mod: 'Sueño Floral', prog: 'Yackie Charles' },
      { idmod: '009', op: 'I09', maq: '933HP', desc: 'Prenda Naranja', mod: 'Atardecer Cálido', prog: 'Edgar' },
      { idmod: '010', op: 'J10', maq: '930', desc: 'Prenda Lila', mod: 'Bruma Violeta', prog: 'Yackie Charles' },
      { idmod: '011', op: 'K11', maq: '502', desc: 'Prenda Marrón', mod: 'Tierra Noble', prog: 'Edgar' },
      { idmod: '012', op: 'L12', maq: '933HP', desc: 'Prenda Gris', mod: 'Acero Urbano', prog: 'Yackie Charles' }
    ];

    this.despachosList = [
      { idmod: '001', op: '741', t1: 3, t2: 17, t3: 28, t4: 9, t5: 2, t6: 12 },
      { idmod: '001', op: '147', t1: 12, t2: 8, t3: 24, t4: 5 },
      { idmod: '001', op: '852', t1: 6, t2: 21, t3: 2, t4: 19, t5: 30, t6: 11, t7: 7, t8: 26, t9: 10, t10: 23, t11: 8 },
      { idmod: '001', op: '258', t1: 26, t2: 9, t3: 4 },
      { idmod: '001', op: '963', t1: 18, t2: 1, t3: 29, t4: 22, t5: 10 },
      { idmod: '001', op: '369', t1: 13, t2: 25, t3: 7, t4: 16, t5: 3, t6: 20 },


      { idmod: '002', op: 'B02', t1: 0, t2: 8, t3: 3 },
      { idmod: '003', op: 'C03', t1: 2, t2: 0, t3: 6 },
    ];

    this.piezasListAll = [
      {
        idmod: '001', op: '741', tval: 't1', piezas: [
          { nombre: 'P1', cantidad: 10 },
          { nombre: 'P2', cantidad: 5 },
          { nombre: 'P3', cantidad: 2 },
          { nombre: 'P4', cantidad: 12 },
          { nombre: 'P5', cantidad: 7 },
          { nombre: 'P6', cantidad: 9 },
          { nombre: 'P7', cantidad: 15 },
          { nombre: 'P8', cantidad: 3 },
          { nombre: 'P9', cantidad: 11 },
          { nombre: 'P10', cantidad: 8 },
          { nombre: 'P11', cantidad: 6 },
          { nombre: 'P12', cantidad: 13 },
          { nombre: 'P13', cantidad: 4 },
          { nombre: 'P14', cantidad: 16 },
          { nombre: 'P15', cantidad: 14 },
          { nombre: 'P16', cantidad: 1 },
        ]
      },
      {
        idmod: '001', op: '741', tval: 't2', piezas: [
          { nombre: 'P1', cantidad: 4 },
          { nombre: 'P2', cantidad: 9 },
          { nombre: 'P3', cantidad: 11 },
          { nombre: 'P4', cantidad: 6 },
          { nombre: 'P5', cantidad: 15 },
          { nombre: 'P6', cantidad: 3 },
        ]
      },
      {
        idmod: '001', op: '852', tval: 't6', piezas: [
          { nombre: 'P1', cantidad: 8 },
          { nombre: 'P2', cantidad: 14 },
          { nombre: 'P3', cantidad: 6 },
          { nombre: 'P4', cantidad: 2 },
          { nombre: 'P5', cantidad: 10 },
          { nombre: 'P6', cantidad: 12 },
          { nombre: 'P7', cantidad: 9 },
          { nombre: 'P8', cantidad: 3 },
          { nombre: 'P9', cantidad: 11 },
          { nombre: 'P10', cantidad: 8 },
          { nombre: 'P11', cantidad: 6 },
          { nombre: 'P12', cantidad: 13 },
          { nombre: 'P13', cantidad: 4 },
          { nombre: 'P14', cantidad: 16 },
          { nombre: 'P15', cantidad: 14 },
          { nombre: 'P16', cantidad: 1 },
        ]
      },
      {
        idmod: '001', op: '369', tval: 't3', piezas: [
          { nombre: 'P1', cantidad: 7 },
          { nombre: 'P2', cantidad: 8 },
          { nombre: 'P3', cantidad: 4 },
          { nombre: 'P4', cantidad: 9 },
          { nombre: 'P5', cantidad: 5 },
          { nombre: 'P6', cantidad: 3 },
          { nombre: 'P7', cantidad: 11 },
          { nombre: 'P8', cantidad: 6 },
        ]
      },
    ];

    this.botonesExtra = Array.from({ length: 11 }, (_, i) => i + 1);

    if (this.maquina) {
      this.filtrarPorMaquina(this.maquina);
    } else {
      this.filteredPrendas = this.dataList;
    }
  }*/













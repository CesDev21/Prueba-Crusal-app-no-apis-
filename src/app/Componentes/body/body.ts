import { Component, SimpleChanges, Input, ChangeDetectorRef } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { DialogPieza } from '../dialog-pieza/dialog-pieza';
import { CacheService } from '../../../core/services/cache-service';
import { environment } from '../../../environments/environment.local';
import { envImg } from '../../../environments/environment.img';
import { envExcel } from '../../../environments/environment.excel';
import { DialogExcel } from '../dialog-excel/dialog-excel';

@Component({
  selector: 'app-body',
  imports: [RouterModule, MatIconModule, CommonModule, MatCardModule, MatButtonModule],
  standalone: true,
  templateUrl: './body.html',
  styleUrl: './body.css',
})
export class Body {
  // INPUTS
  @Input() maquina: string = '';

  // DATOS DE PRENDAS Y DESPACHOS
  dataList: any[] = [];
  filteredPrendas: any[] = [];
  selectedPrenda: any = null;
  prendaSeleccionada: any = null;

  // DESPACHOS
  despachosList: any[] = [];
  botonSeleccionado: number | null = null;
  botonDespachoSeleccionado: number | null = null;

  // TALLAS
  tallasList: { cantidad: number, columnas: string, nombre: string }[] = [];
  activeExtraButton: number = -1;
  mostrarBotonesExtra: boolean = false;
  botonesExtra: number[] = [];

  // PIEZAS
  piezasListAll: any[] = [];
  piezasList: { pieza: string; cantidad: number; cantidadDespacho?: number; cantidadRestante?: number }[] = [];
  activePiezaButton: number = -1;
  mostrarBotones16: boolean = false;

  // ESTADOS Y UI
  selectedMachine: string = '';
  activeBelowButton: number = -1;
  activeRightButton: number = -1;
  abrirModal: Boolean = false;

  // IMÁGENES Y CACHE
  imageBasePath = envImg.imageBasePath;
  modelImages: { [idmod: string]: string } = {};
  private imageCache = new Map<string, string>();
  isImageLoading: boolean = false;

  constructor(private http: HttpClient, private cd: ChangeDetectorRef, private dialog: MatDialog, private cache: CacheService) {
  }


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
  // ===== DATA FALSA =====================================================================================================================================================================================================================
  // ==============================================================================================================================================================================================================================================

  private loadMockPrendas(maq: string): void {
    const mockData = [
      { idmod: 'M001', op: 'OP001', maq: '822', desc: 'Polo Azul', mod: 'M001', prog: 'Yackie Charles', tej: 'Jersey', tit: 'NM 28/1', col: 'Azul Marino', cli: 'Cliente A', tll: 'STD' },
      { idmod: 'M002', op: 'OP002', maq: '822', desc: 'Polo Rojo', mod: 'M002', prog: 'Yackie Charles', tej: 'Pique', tit: 'NM 30/1', col: 'Rojo', cli: 'Cliente B', tll: 'STD' },
      { idmod: 'M003', op: 'OP003', maq: '502HP', desc: 'Chompa Verde', mod: 'M003', prog: 'Edgar', tej: 'Interlock', tit: 'NM 24/1', col: 'Verde', cli: 'Cliente C', tll: 'XL' },
      { idmod: 'M004', op: 'OP004', maq: '502HP', desc: 'Chompa Negra', mod: 'M004', prog: 'Edgar', tej: 'Rib', tit: 'NM 26/1', col: 'Negro', cli: 'Cliente A', tll: 'STD' },
      { idmod: 'M005', op: 'OP005', maq: '502', desc: 'Polo Blanco', mod: 'M005', prog: 'Yackie Charles', tej: 'Jersey', tit: 'NM 30/1', col: 'Blanco', cli: 'Cliente D', tll: 'M' },
      { idmod: 'M006', op: 'OP006', maq: '502', desc: 'Polo Amarillo', mod: 'M006', prog: 'Yackie Charles', tej: 'Pique', tit: 'NM 28/1', col: 'Amarillo', cli: 'Cliente E', tll: 'STD' },
      { idmod: 'M007', op: 'OP007', maq: '530', desc: 'Chaleco Gris', mod: 'M007', prog: 'Edgar', tej: 'Interlock', tit: 'NM 24/1', col: 'Gris', cli: 'Cliente F', tll: 'L' },
      { idmod: 'M008', op: 'OP008', maq: '530', desc: 'Chaleco Azul', mod: 'M008', prog: 'Edgar', tej: 'Jersey', tit: 'NM 26/1', col: 'Azul', cli: 'Cliente G', tll: 'STD' },
      { idmod: 'M009', op: 'OP009', maq: '933', desc: 'Cardigan Rosa', mod: 'M009', prog: 'Yackie Charles', tej: 'Rib', tit: 'NM 28/1', col: 'Rosa', cli: 'Cliente H', tll: 'S' },
      { idmod: 'M010', op: 'OP010', maq: '933', desc: 'Cardigan Morado', mod: 'M010', prog: 'Yackie Charles', tej: 'Jersey', tit: 'NM 30/1', col: 'Morado', cli: 'Cliente I', tll: 'STD' },
      { idmod: 'M011', op: 'OP011', maq: '933HP', desc: 'Buzo Naranja', mod: 'M011', prog: 'Edgar', tej: 'French Terry', tit: 'NM 20/1', col: 'Naranja', cli: 'Cliente J', tll: 'XL' },
      { idmod: 'M012', op: 'OP012', maq: '933HP', desc: 'Buzo Celeste', mod: 'M012', prog: 'Edgar', tej: 'Fleece', tit: 'NM 24/1', col: 'Celeste', cli: 'Cliente K', tll: 'STD' },
    ];

    this.dataList = mockData;
    this.cache.set(`maquina_${maq}`, mockData);
    this.filtrarPorMaquina(maq);

    console.log('[Body] Datos mock de prendas cargados para máquina:', maq);
  }

  private loadMockDespachos(idmod: string, op: string): void {
    const mockDespachos = [
      // Despachos para M001 (Polo Azul)
      { iddh: 1, idmod: 'M001', op: 'OP001', cli: 'Cliente A', col: 'Azul Marino', desp: '07964', tll: 'STD', t1: 10, t2: 15, t3: 20, t4: 12, t5: 8, t6: 18, t7: 25, t8: 14, t9: 22, t10: 16, t11: 11 },
      { iddh: 2, idmod: 'M001', op: 'OP001', cli: 'Cliente B', col: 'Azul Cielo', desp: '08125', tll: 'STD', t1: 8, t2: 12, t3: 18, t4: 10, t5: 6, t6: 15, t7: 20, t8: 11, t9: 19, t10: 13, t11: 9 },

      // Despachos para M002 (Polo Rojo)
      { iddh: 3, idmod: 'M002', op: 'OP002', cli: 'Cliente B', col: 'Rojo', desp: '08236', tll: 'STD', t1: 12, t2: 18, t3: 25, t4: 15, t5: 10, t6: 22, t7: 30, t8: 17, t9: 28, t10: 20, t11: 14 },
      { iddh: 4, idmod: 'M002', op: 'OP002', cli: 'Cliente C', col: 'Rojo Vino', desp: '08347', tll: 'STD', t1: 6, t2: 9, t3: 14, t4: 8, t5: 5, t6: 12, t7: 16, t8: 9, t9: 15, t10: 10, t11: 7 },

      // Despachos para M003 (Chompa Verde)
      { iddh: 5, idmod: 'M003', op: 'OP003', cli: 'Cliente C', col: 'Verde', desp: '08458', tll: 'XL', t1: 14, t2: 20, t3: 28, t4: 16, t5: 11, t6: 24, t7: 32, t8: 18, t9: 26, t10: 22, t11: 15 },
      { iddh: 6, idmod: 'M003', op: 'OP003', cli: 'Cliente D', col: 'Verde Oscuro', desp: '08569', tll: 'XL', t1: 9, t2: 13, t3: 19, t4: 11, t5: 7, t6: 16, t7: 21, t8: 12, t9: 20, t10: 14, t11: 10 },

      // Despachos para M004 (Chompa Negra)
      { iddh: 7, idmod: 'M004', op: 'OP004', cli: 'Cliente A', col: 'Negro', desp: '08670', tll: 'STD', t1: 11, t2: 17, t3: 23, t4: 13, t5: 9, t6: 19, t7: 27, t8: 15, t9: 24, t10: 18, t11: 12 },
      { iddh: 8, idmod: 'M004', op: 'OP004', cli: 'Cliente E', col: 'Negro Carbón', desp: '08781', tll: 'STD', t1: 7, t2: 10, t3: 15, t4: 9, t5: 6, t6: 13, t7: 17, t8: 10, t9: 16, t10: 11, t11: 8 },

      // Despachos para M005 (Polo Blanco)
      { iddh: 9, idmod: 'M005', op: 'OP005', cli: 'Cliente D', col: 'Blanco', desp: '08892', tll: 'M', t1: 13, t2: 19, t3: 26, t4: 14, t5: 10, t6: 21, t7: 29, t8: 16, t9: 25, t10: 19, t11: 13 },
      { iddh: 10, idmod: 'M005', op: 'OP005', cli: 'Cliente F', col: 'Blanco Hueso', desp: '08903', tll: 'M', t1: 8, t2: 11, t3: 16, t4: 10, t5: 7, t6: 14, t7: 18, t8: 11, t9: 17, t10: 12, t11: 9 },

      // Despachos para M006 (Polo Amarillo)
      { iddh: 11, idmod: 'M006', op: 'OP006', cli: 'Cliente E', col: 'Amarillo', desp: '09014', tll: 'STD', t1: 15, t2: 21, t3: 29, t4: 17, t5: 12, t6: 23, t7: 31, t8: 19, t9: 27, t10: 21, t11: 16 },
      { iddh: 12, idmod: 'M006', op: 'OP006', cli: 'Cliente G', col: 'Amarillo Oro', desp: '09125', tll: 'STD', t1: 10, t2: 14, t3: 20, t4: 12, t5: 8, t6: 17, t7: 22, t8: 13, t9: 21, t10: 15, t11: 11 },

      // Despachos para M007 (Chaleco Gris)
      { iddh: 13, idmod: 'M007', op: 'OP007', cli: 'Cliente F', col: 'Gris', desp: '09236', tll: 'L', t1: 12, t2: 16, t3: 24, t4: 14, t5: 9, t6: 20, t7: 26, t8: 15, t9: 23, t10: 17, t11: 12 },
      { iddh: 14, idmod: 'M007', op: 'OP007', cli: 'Cliente H', col: 'Gris Plata', desp: '09347', tll: 'L', t1: 7, t2: 11, t3: 17, t4: 9, t5: 6, t6: 14, t7: 19, t8: 10, t9: 18, t10: 13, t11: 8 },

      // Despachos para M008 (Chaleco Azul)
      { iddh: 15, idmod: 'M008', op: 'OP008', cli: 'Cliente G', col: 'Azul', desp: '09458', tll: 'STD', t1: 14, t2: 18, t3: 26, t4: 16, t5: 11, t6: 22, t7: 28, t8: 17, t9: 25, t10: 19, t11: 14 },
      { iddh: 16, idmod: 'M008', op: 'OP008', cli: 'Cliente I', col: 'Azul Rey', desp: '09569', tll: 'STD', t1: 9, t2: 12, t3: 19, t4: 11, t5: 7, t6: 15, t7: 20, t8: 12, t9: 18, t10: 14, t11: 9 },

      // Despachos para M009 (Cardigan Rosa)
      { iddh: 17, idmod: 'M009', op: 'OP009', cli: 'Cliente H', col: 'Rosa', desp: '09670', tll: 'S', t1: 11, t2: 15, t3: 22, t4: 13, t5: 8, t6: 18, t7: 24, t8: 14, t9: 21, t10: 16, t11: 11 },
      { iddh: 18, idmod: 'M009', op: 'OP009', cli: 'Cliente J', col: 'Rosa Pastel', desp: '09781', tll: 'S', t1: 6, t2: 10, t3: 14, t4: 8, t5: 5, t6: 12, t7: 15, t8: 9, t9: 14, t10: 10, t11: 7 },

      // Despachos para M010 (Cardigan Morado)
      { iddh: 19, idmod: 'M010', op: 'OP010', cli: 'Cliente I', col: 'Morado', desp: '09892', tll: 'STD', t1: 13, t2: 17, t3: 25, t4: 15, t5: 10, t6: 21, t7: 27, t8: 16, t9: 24, t10: 18, t11: 13 },
      { iddh: 20, idmod: 'M010', op: 'OP010', cli: 'Cliente K', col: 'Morado Oscuro', desp: '09903', tll: 'STD', t1: 8, t2: 11, t3: 16, t4: 10, t5: 6, t6: 14, t7: 18, t8: 11, t9: 17, t10: 12, t11: 8 },

      // Despachos para M011 (Buzo Naranja)
      { iddh: 21, idmod: 'M011', op: 'OP011', cli: 'Cliente J', col: 'Naranja', desp: '10014', tll: 'XL', t1: 16, t2: 22, t3: 30, t4: 18, t5: 13, t6: 25, t7: 33, t8: 20, t9: 29, t10: 23, t11: 17 },
      { iddh: 22, idmod: 'M011', op: 'OP011', cli: 'Cliente L', col: 'Naranja Intenso', desp: '10125', tll: 'XL', t1: 11, t2: 15, t3: 21, t4: 13, t5: 9, t6: 18, t7: 23, t8: 14, t9: 22, t10: 16, t11: 12 },

      // Despachos para M012 (Buzo Celeste)
      { iddh: 23, idmod: 'M012', op: 'OP012', cli: 'Cliente K', col: 'Celeste', desp: '10236', tll: 'STD', t1: 15, t2: 20, t3: 28, t4: 17, t5: 12, t6: 24, t7: 30, t8: 18, t9: 27, t10: 21, t11: 15 },
      { iddh: 24, idmod: 'M012', op: 'OP012', cli: 'Cliente A', col: 'Celeste Claro', desp: '10347', tll: 'STD', t1: 10, t2: 13, t3: 18, t4: 11, t5: 8, t6: 16, t7: 21, t8: 12, t9: 19, t10: 14, t11: 10 },
    ];

    // Filtrar solo los despachos que coinciden con el idmod y op solicitados
    const despachosFiltrados = mockDespachos.filter(d => d.idmod === idmod && d.op === op);

    this.despachosList = despachosFiltrados;
    this.cache.set(`despacho_${idmod}_${op}`, despachosFiltrados);

    console.log('[Body] Datos mock de despachos cargados:', despachosFiltrados.length);
  }

  private loadMockTallas(tll: string): void {
    let mockTallas: any[] = [];

    if (tll === 'STD') {
      mockTallas = [{
        t1: 'XS', t2: 'S', t3: 'M', t4: 'L', t5: 'XL', t6: 'XXL',
        t7: '28', t8: '30', t9: '32', t10: '34', t11: '36'
      }];
    } else if (tll === 'XL') {
      mockTallas = [{
        t1: 'S', t2: 'M', t3: 'L', t4: 'XL', t5: '2XL', t6: '3XL',
        t7: '30', t8: '32', t9: '34', t10: '36', t11: '38'
      }];
    } else if (tll === 'M') {
      mockTallas = [{
        t1: 'XXS', t2: 'XS', t3: 'S', t4: 'M', t5: 'L', t6: 'XL',
        t7: '26', t8: '28', t9: '30', t10: '32', t11: '34'
      }];
    } else {
      // Tallas por defecto
      mockTallas = [{
        t1: 'T1', t2: 'T2', t3: 'T3', t4: 'T4', t5: 'T5', t6: 'T6',
        t7: 'T7', t8: 'T8', t9: 'T9', t10: 'T10', t11: 'T11'
      }];
    }

    this.cache.set(`talla_${tll}`, mockTallas);
    this.tallasList = this.mapTallas(mockTallas, tll);

    console.log('[Body] Datos mock de tallas cargados para:', tll);
  }

  private loadMockPiezas(iddh: string, idmod: string, tval: string): void {
    // Generar piezas únicas por cada combinación iddh + idmod + tval
    const seed = parseInt(iddh) + parseInt(idmod.replace(/\D/g, '')) + parseInt(tval);

    const mockPiezas = [
      { pieza: 'Delantero', cantidad: 2, cnt: seed % 3, tiempo: 15 },
      { pieza: 'Espalda', cantidad: 1, cnt: (seed + 1) % 2, tiempo: 18 },
      { pieza: 'Manga Izq', cantidad: 1, cnt: (seed + 2) % 2, tiempo: 12 },
      { pieza: 'Manga Der', cantidad: 1, cnt: (seed + 3) % 2, tiempo: 12 },
      { pieza: 'Cuello', cantidad: 1, cnt: (seed + 4) % 2, tiempo: 8 }
    ];

    this.piezasListAll = mockPiezas;
    this.piezasList = mockPiezas.map(p => ({
      pieza: p.pieza,
      cantidad: p.cantidad,
      cantidadRestante: Math.max(p.cantidad - p.cnt, 0)
    }));

    this.cache.set(`pieza_${iddh}_${idmod}_${tval}`, mockPiezas);
    this.mostrarBotonesExtra = true;
    this.activePiezaButton = -1;

    console.log(`[Body] Datos mock de piezas cargados - iddh: ${iddh}, idmod: ${idmod}, tval: ${tval}`, mockPiezas.length);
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

    this.loadMockPrendas(maqStr);
    return;

    // const cacheKey = `maquina_${maqStr}`;
    // const cached = this.cache.get<any[]>(cacheKey);
    // if (cached) {
    //   //console.log(`[Cache] Maquina "${maqStr}" obtenida del caché`);
    //   this.dataList = cached;
    //   this.filtrarPorMaquina(maqStr);
    //   return;
    // }

    // const url = `${environment.apiUrl}/gantt/modelo?maq=${maqStr}`;
    // this.http.get<any[]>(url).subscribe({
    //   next: (result) => {
    //     this.dataList = result;
    //     this.cache.set(cacheKey, result);
    //     this.filtrarPorMaquina(maqStr);
    //   }
    // });
  }

  ObtenerDespachos(idmod: string, op: string) {

    this.loadMockDespachos(idmod, op);
    return;
    // const cacheKey = `despacho_${idmod}_${op}`;
    // const cached = this.cache.get<any[]>(cacheKey);
    // if (cached) {
    //   console.log(`[Cache] Despachos ${idmod}-${op} desde caché`);
    //   this.despachosList = cached;
    //   return;
    // }

    // const url = `${environment.apiUrl}/despacho/App?idmod=${idmod}&op=${op}`;

    // this.http.get<any[]>(url).subscribe({
    //   next: (result) => {
    //     this.despachosList = result;
    //   },
    //   error: (err) => {
    //     console.error('[ObtenerDespachos] Error al obtener despachos:', err);
    //   },
    // });
  }

  ObtenerTalla(tll: string) {
    this.loadMockTallas(tll);
    return;
    // //console.log('[verTalla] Talla seleccionada:', this.tallasList);
    // const cacheKey = `talla_${tll}`;
    // const cached = this.cache.get<any>(cacheKey);
    // if (cached) {
    //   //console.log(`[Cache] Tallas para ${tll} desde caché`);
    //   this.tallasList = this.mapTallas(cached, tll);
    //   return;
    // }

    // const url = `${environment.apiUrl}/talla/talla?talla=${tll}`;
    // this.http.get<any>(url).subscribe({
    //   next: (result) => {
    //     if (!result) {
    //       console.warn(`[ObtenerTalla] La API devolvió undefined para ${tll}`);
    //       return;
    //     }
    //     this.cache.set(cacheKey, result);
    //     this.tallasList = this.mapTallas(result, tll);
    //     //console.log('[verTalla] Talla seleccionada:', this.tallasList);
    //   },
    //   error: (err) => console.error('[ObtenerTalla] Error al obtener Tallas:', err),
    // });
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
    if (!iddh || !idmod || !tval) {
      console.warn('[ObtenerPiezas] Parámetros inválidos:', { iddh, idmod, tval });
      return;
    }

    this.loadMockPiezas(iddh, idmod, tval);
    return;
    // console.log('[verPezas] Pieza seleccionada:', this.piezasList);
    // const cacheKey = `pieza_${tval}`;
    // const cached = this.cache.get<any[]>(cacheKey);
    // if (cached) {
    //   console.log(`[Cache] Piezas ${iddh}-${idmod}-${tval} desde caché`);
    //   this.piezasList = cached;
    //   this.mostrarBotonesExtra = true;
    //   this.activePiezaButton = -1;
    //   return;
    // }

    // const url = `${environment.apiUrl}/production/pieza?iddh=${iddh}&idmod=${idmod}&tval=${tval}`;
    // //console.log('[ObtenerPiezas] URL a consumir:', url);

    // this.http.get<any[]>(url).subscribe({
    //   next: (result) => {

    //     // Guardamos la lista completa por si la necesitamos
    //     this.piezasListAll = result;

    //     // Mapear a la estructura { piezas, cantidad }
    //     this.piezasList = result.map(p => {
    //       const pieza = p.pieza || p.nombre || 'N/A';
    //       const cantidad = p.cantidad || p.cnt || 0;
    //       return { pieza, cantidad };
    //     });

    //     this.mostrarBotonesExtra = true;
    //     this.activePiezaButton = -1;
    //   },
    //   error: (err) => console.error('[ObtenerPiezas] Error al obtener piezas:', err),
    // });
  }

  ObtenerRestaPieza(despacho: any, tcol: string, callback: (data: { cantidadDespacho: number, piezas: any[] }) => void) {
    //console.log('[ObtenerCantidades] Iniciando - Despacho:', despacho.op, 'Talla:', tcol);
    const cantidadDespacho = despacho[tcol] || 0;
    //console.log('[ObtenerCantidades] Cantidad en despacho:', cantidadDespacho);

    const tval = parseInt(tcol.replace('t', ''), 10);

    const url = `${environment.apiUrl}/production/pieza?iddh=${despacho.iddh}&idmod=${despacho.idmod}&tval=${tval}`;
    //console.log('[ObtenerCantidades] URL construida:', url);

    this.http.get<any[]>(url).subscribe({
      next: (piezas: any[]) => {
        //console.log('[ObtenerCantidades] Piezas recibidas:', piezas.length);

        const piezasActualizadas = piezas.map(p => {
          const cntPieza = p.cnt || 0;
          const cantidadRestante = Math.max(cantidadDespacho - cntPieza, 0);

          //console.log(`[ObtenerCantidades] ${p.pieza}: Despacho ${cantidadDespacho} - cnt ${cntPieza} = ${cantidadRestante}`);

          return {
            ...p,
            cantidadRestante
          };
        });

        this.piezasList = piezasActualizadas;
        callback({ cantidadDespacho, piezas: piezasActualizadas });
      },
      error: (err: any) => {
        console.error('[ObtenerCantidades] Error:', err.status, err.message);
        this.piezasList = [];
        callback({ cantidadDespacho, piezas: [] });
      }
    });
  }

  ObtenerRestaDespacho(callback: (data: { cantidadesRestantes: any[] }) => void) {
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

        for (let i = 1; i <= 11; i++) {
          const col = `t${i}`;
          const cantidadOriginal = despacho[col] || 0;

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

  ObtenerImagenes(prenda: any, reducirCalidad: boolean = false, calidad: number = 0.5): string | Promise<string> {
    const defaultImage = '/notfound.png';
    // const url = `${envImg.apiUrl}${envImg.imageBasePath}${prenda.mod}/${prenda.mod}.png?size=small`;
    // if (this.imageCache.has(url)) {
    //   return this.imageCache.get(url)!;
    // }
    // this.imageCache.set(url, url);

    // if (reducirCalidad) {
    //   return this.reducirCalidadImagen(url, calidad).then(dataUrl => {
    //     this.imageCache.set(url, dataUrl);
    //     return dataUrl;
    //   });
    // }

    // return url;
    return defaultImage;
  }

  async reducirCalidadImagen(imageUrl: string, quality: number = 0.5): Promise<string> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'Anonymous';
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject('No se pudo obtener el contexto del canvas');
          return;
        }
        ctx.drawImage(img, 0, 0);
        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        resolve(dataUrl);
      };
      img.onerror = (err) => reject(err);
      img.src = imageUrl;
    });
  }

  ErrorImagen(event: Event) {
    const target = event.target as HTMLImageElement;
    this.imageCache.set(target.src, 'notfound.png');
    target.src = 'notfound.png';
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

    // this.ObtenerRestaDespacho(({ cantidadesRestantes }) => {
    //   //console.log('[seleccionarDespacho] Resultados de todas las tallas:', cantidadesRestantes);

    //   // Opcional: actualizar la lista de tallas con los valores restantes
    //   this.tallasList.forEach(t => {
    //     const resultado = cantidadesRestantes.find(r => r.columna === t.columnas);
    //     if (resultado) {
    //       t.cantidad = resultado.cantidadRestante;
    //     }
    //   });
    // });
  }

  seleccionarTalla(talla: any, index: number) {
    this.activeExtraButton = index;

    if (this.botonSeleccionado !== null) {
      const despacho = this.despachosList[this.botonSeleccionado];
      const tcol = this.tallasList[this.activeExtraButton].columnas;
      const tval = tcol.replace('t', ''); // Extraer el número de talla (ej: 't1' -> '1')

      console.log('[seleccionarTalla] Llamando ObtenerPiezas con:', {
        iddh: despacho.iddh,
        idmod: despacho.idmod,
        tval: tval
      });

      this.ObtenerPiezas(despacho.iddh.toString(), despacho.idmod, tval);

      // this.ObtenerRestaPieza(despacho, tcol, ({ cantidadDespacho, piezas }) => {
      //   const piezasActualizadas = piezas.map(p => ({
      //     ...p,
      //     cantidad: Math.max(cantidadDespacho - (p.cnt || 0), 0)
      //   }));


      //   this.piezasList = piezasActualizadas;
      // });
    } else {
      console.warn('[seleccionarTalla] No hay despacho seleccionado.');
    }
  }

  /*
  seleccionarTalla(talla: any, index: number) {
    this.activeExtraButton = index;

    if (this.botonSeleccionado !== null) {
      const despacho = this.despachosList[this.botonSeleccionado];
      const tcol = this.tallasList[this.activeExtraButton].columnas;

      // this.ObtenerRestaPieza(despacho, tcol, ({ cantidadDespacho, piezas }) => {
      //   const piezasActualizadas = piezas.map(p => ({
      //     ...p,
      //     cantidad: Math.max(cantidadDespacho - (p.cnt || 0), 0)
      //   }));


      //   this.piezasList = piezasActualizadas;
      // });
    } else {
      console.warn('[seleccionarTalla] No hay despacho seleccionado.');
    }
  }*/

  //PENDIENTE 
  abrirModalExcel() {
    const mod = this.selectedPrenda.mod;
    const url = `${envExcel.apiUrl}${envExcel.ExcelBasePath}${mod}/Produccion/${mod}.xlsx`;
    this.dialog.open(DialogExcel, {
      width: '90vw',
      height: '80vh',
      data: { url }
    });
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

  // ===== Botones talla Verdes ===============================================================================================
  MostrarBotonesTalla(index: number) {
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

  // ===== Botones Piezas Naranja ==============================================================================================
  MostrarBotonesPieza(index?: number) {
    if (this.mostrarBotones16) {
      this.mostrarBotones16 = false;
    } else {
      this.mostrarBotones16 = true;
    }
  }

  /*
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

    const ahora = new Date();
    const año = ahora.getFullYear();
    const mes = String(ahora.getMonth() + 1).padStart(2, '0');
    const dia = String(ahora.getDate()).padStart(2, '0');
    const horas = String(ahora.getHours()).padStart(2, '0');
    const minutos = String(ahora.getMinutes()).padStart(2, '0');
    const segundos = String(ahora.getSeconds()).padStart(2, '0');
    const fecha = `${año}-${mes}-${dia}T${horas}:${minutos}:${segundos}`;

    this.ObtenerRestaDespacho(({ cantidadesRestantes }) => {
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
            cantidad: pieza.cantidadRestante ?? pieza.cantidad,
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
      });

      // Escuchar el cierre del diálogo
      dialogRef.afterClosed().subscribe(result => {
        if (result?.success && result?.recargarPiezas) {
          //console.log('[abrirDialog] Diálogo cerrado con éxito, actualizando cantidades...');

          // Actualizar las cantidades restantes
          if (despacho && talla) {
            this.ObtenerRestaPieza(despacho, talla.columnas, ({ cantidadDespacho, piezas }) => {
              this.piezasList = piezas;
              this.cd.detectChanges();
              //console.log('[abrirDialog] Piezas actualizadas:', this.piezasList);
            });
          }
        }
      });
    });
  }*/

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

    const ahora = new Date();
    const año = ahora.getFullYear();
    const mes = String(ahora.getMonth() + 1).padStart(2, '0');
    const dia = String(ahora.getDate()).padStart(2, '0');
    const horas = String(ahora.getHours()).padStart(2, '0');
    const minutos = String(ahora.getMinutes()).padStart(2, '0');
    const segundos = String(ahora.getSeconds()).padStart(2, '0');
    const fecha = `${año}-${mes}-${dia}T${horas}:${minutos}:${segundos}`;

    // Calcular tvalor y cantidadRestante directamente desde los datos mock
    const tallaColumna = talla?.columnas || '';
    const tvalor = parseInt(tallaColumna.replace('t', '')) || 0;

    // Obtener cantidad restante directamente del despacho (datos mock)
    const cantidadDespacho = despacho ? despacho[tallaColumna] || 0 : 0;
    const cantidadRestante = {
      columna: tallaColumna,
      cantidadOriginal: cantidadDespacho,
      cntTotal: 0, // En modo mock, asumimos que no hay producción previa
      cantidadRestante: cantidadDespacho
    };

    const dialogRef = this.dialog.open(DialogPieza, {
      width: 'auto',
      height: 'auto',
      maxWidth: '90vw',
      data: {
        pieza: {
          nombre: pieza.pieza,
          cantidad: pieza.cantidadRestante ?? pieza.cantidad,
          tiempo: pieza.tiempo
        },
        prenda: despacho ? {
          mod: despacho.idmod, // Usar idmod en lugar de mod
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
    });

    // Escuchar el cierre del diálogo
    dialogRef.afterClosed().subscribe(result => {
      if (result?.success && result?.recargarPiezas) {
        console.log('[abrirDialog] Diálogo cerrado con éxito, recargando piezas...');

        // Recargar las piezas con datos mock actualizados
        if (despacho && talla) {
          const tval = tallaColumna.replace('t', '');
          this.loadMockPiezas(despacho.iddh.toString(), despacho.idmod, tval);
          this.cd.detectChanges();
          console.log('[abrirDialog] Piezas actualizadas:', this.piezasList);
        }
      }
    });
  }
  
}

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











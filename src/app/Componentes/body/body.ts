import { Component } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { RouterModule, ActivatedRoute } from '@angular/router';
import { Input } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { ChangeDetectorRef } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { DialogPieza } from '../dialog-pieza/dialog-pieza';
import { inject } from '@angular/core';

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

  tallasList: { cantidad: number, columnas: string }[] = [];
  despachosList: any[] = [];
  dataList: any[] = [];

  piezasListAll: any[] = [];
  piezasList: { nombre: string; cantidad: number }[] = [];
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

  /*
  constructor(private http: HttpClient, private cd: ChangeDetectorRef, private dialog: MatDialog) {
  }
  */

  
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
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['maquina'] && this.maquina) {
      this.ObtenerMaquina(this.maquina);
    }
  }

  // ===== APIS ==============================================================================================

  ObtenerMaquina(maq: string) {
    const url = `https://192.168.2.119:8080/api/gantt/modelo?maq=${maq}`;
    //console.log('Llamando a la API:', url);

    this.http.get<any[]>(url).subscribe({
      next: (result) => {
        //console.log('Datos recibidos de la API:', result);
        this.dataList = result;
        this.filtrarPorMaquina(maq);
      },
      error: (err) => console.error('Error al obtener los datos:', err)
    });
  }

  // Descomentar tambien la api obtener despacho

  /* 
  ObtenerDespachos(idmod: string, op: string) {
    // Punto de control: preparación de llamada
    const url = `https://192.168.2.119:8080/api/despacho/App?idmod=${idmod}&op=${op}`;

    this.http.get<any[]>(url).subscribe({
      next: (result) => {
        this.despachosList = result;
      },
      error: (err) => {
        console.error('[ObtenerDespachos] Error al obtener despachos:', err);
      },
    });
  }*/

  /*
  ObtenerPiezas(iddh: string, idmod: string, tval: string) {
    const url = `https://192.168.2.119:8080/api/trproduction/piezas?iddh=${iddh}&idmod=${idmod}&tval=${tval}`;
    this.http.get<any[]>(url).subscribe({
      next: (result) => {
        console.log('Piezas recibidas:', result);
        this.tallasList = result;
        this.mostrarBotonesExtra = true; //activar los botones
        this.activeExtraButton = -1;     //resetear selección
      },
      error: (err) => console.error('Error al obtener piezas:', err),
    });
  }*/

  // ===== FUNCIONES =======================================================================================================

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

    const tempTallas: { cantidad: number; columnas: string }[] = [];
    for (let i = 1; i <= 11; i++) {
      const col = `t${i}`;
      const cantidad = despacho[col];
      if (cantidad && cantidad !== 0) {
        tempTallas.push({ cantidad, columnas: col });
      }
    }

    this.tallasList = tempTallas;
    this.botonSeleccionado = index;
    this.mostrarBotonesExtra = tempTallas.length > 0;
    this.mostrarBotones16 = false;
    this.activeExtraButton = -1;
    this.piezasList = [];
    this.activePiezaButton = -1;
  }

  seleccionarTalla(talla: any, index: number) {
    this.activeExtraButton = index;
    console.log('Talla seleccionada:', talla);

    // Verificar que haya un despacho seleccionado
    const despacho = this.botonSeleccionado !== null ? this.despachosList[this.botonSeleccionado] : null;
    if (!despacho) return;

    // Buscar las piezas según idmod, op y tval
    const piezasData = this.piezasListAll.find(p =>
      p.idmod === despacho.idmod && p.op === despacho.op && p.tval === talla.columnas
    );

    if (piezasData) {
      this.piezasList = piezasData.piezas;
      this.mostrarBotones16 = true;
    } else {
      this.piezasList = [];
      this.mostrarBotones16 = false;
    }
  }


  extraerTallas(despacho: any) {
    const tempTallas: Array<{ cantidad: number, talla: string }> = [];
    for (let i = 1; i <= 11; i++) {
      const col = `t${i}`;
      if (despacho[col] && despacho[col] !== 0) {
        tempTallas.push({ cantidad: despacho[col], talla: despacho.tll });
      }
    }
    return tempTallas;
  }

  // ===== Body Detalles =================================================================================================

  
  verDetalles(prenda: any) {
    console.log('[verDetalles] Prenda seleccionada:', prenda);
    this.selectedPrenda = prenda;
    this.mostrarBotonesExtra = false;
    this.mostrarBotones16 = false;

    // Punto de control: filtrando despachos (modo local o temporal)
    this.despachosList = this.despachosList.filter(d => d.idmod === prenda.idmod);

    if (prenda.idmod && prenda.op) {
      console.log('[verDetalles] Prenda válida, lista para solicitar despachos.');
      //this.ObtenerDespachos(prenda.idmod, prenda.op); //Descomentar esta seccion para pbtener depsacho (prueba) 
    } else {
      console.warn('[verDetalles] La prenda seleccionada no contiene idmod u op:', prenda);
    }
  }

  cerrarDetalles() {
    this.selectedPrenda = null;
    this.mostrarBotonesExtra = false;
    this.mostrarBotones16 = false;
    this.botonSeleccionado = null;
    this.tallasList = [];
    this.despachosList = [];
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
    const despacho = this.botonSeleccionado !== null ? this.despachosList[this.botonSeleccionado] : null;
    const talla = this.activeExtraButton !== -1 ? this.tallasList[this.activeExtraButton] : null;
    const dialogRef = this.dialog.open(DialogPieza, {
      width: 'auto',
      height: 'auto',
      maxWidth: '90vw',
      data: {
        nombre: pieza.nombre,
        cantidad: pieza.cantidad,
      }
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        console.log('Datos recibidos desde el diálogo:', result);
        const index = this.piezasList.findIndex(p => p.nombre === pieza.nombre);
        if (index !== -1) {
          this.piezasList[index] = result;
        }
      }
    });
  }

  seleccionarExtra(numero: number) {
    console.log('Botón extra seleccionado:', numero);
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
















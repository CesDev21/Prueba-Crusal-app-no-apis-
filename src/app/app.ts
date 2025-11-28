import { Component, signal, computed, ViewChild, AfterViewInit, HostListener } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { MatSidenav, MatSidenavModule } from '@angular/material/sidenav';
import { Header } from './Componentes/header/header';
import { BarraLateral } from '../shared/barra-lateral/barra-lateral';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Body } from './Componentes/body/body';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    MatSidenavModule,
    Header,
    BarraLateral,
    CommonModule,
    MatSidenavModule,
    Body
  ],

  templateUrl: './app.html',
  styleUrls: ['./app.css'],
})

export class App implements AfterViewInit  {

  @ViewChild('sidenav') sidenav!: MatSidenav;

  constructor(private router: Router) { }

  selectedMachine: string = '';
  collapsed = signal(false);
  sidenavOpened = signal(true);
  selectedPrenda: any = null;
  width = computed(() => (this.collapsed() ? 64 : 400));
  isSmallScreen = false;

  ngAfterViewInit() {
    // Verificar que el sidenav está disponible
    if (this.sidenav) {
      //console.log('[App] ✅ Sidenav inicializado correctamente');
    } else {
      console.error('[App] ❌ Sidenav NO está disponible');
    }
  }

  /**
   * Actualiza el estado del sidenav según el tamaño de pantalla
   */
  updateSidenavState() {
    if (!this.sidenav) return;

    if (this.isSmallScreen) {
      //console.log('[App] 📱 Modo móvil activado');
    } else {
      // Pantallas grandes (≥640px): forzar sidenav abierto
      if (!this.sidenav.opened) {
        this.sidenav.open();
        this.sidenavOpened.set(true);
        //console.log('[App] 🖥️ Sidenav forzado a abierto en pantalla grande');
      }
    }
  }

   @HostListener('window:resize')
  onResize() {
    this.checkScreenSize();
    this.updateSidenavState();
  }

   checkScreenSize() {
    this.isSmallScreen = window.innerWidth < 640;
  }

  onMachineSelected(event: { machine: string }) {
    if (this.selectedMachine === event.machine) {
      // Fuerza el cambio a vacío y luego al valor real para disparar ngOnChanges
      this.selectedMachine = '';
      setTimeout(() => {
        this.selectedMachine = event.machine;
      }, 0);
    } else {
      this.selectedMachine = event.machine;
    }
    this.selectedPrenda = null;

    if (this.isSmallScreen && this.sidenav.opened) {
      this.sidenav.close();
      this.sidenavOpened.set(false);
    }
  }

  /**
   * Maneja el toggle del menú hamburguesa desde el header
   * Solo funciona en móviles (<640px)
   */
  onMenuToggle() {
    if (!this.sidenav) {
      console.error('[App] ❌ Error: sidenav no está inicializado');
      return;
    }

    if (this.isSmallScreen) {
      this.sidenav.toggle();
      this.sidenavOpened.set(this.sidenav.opened);
      //console.log('[App] Sidenav toggled:', this.sidenav.opened ? 'Abierto' : 'Cerrado');
    } else {
      //console.log('[App] ⚠️ Toggle ignorado: pantalla grande, sidenav permanece abierto');
    }
  }
}

import { Component, signal, computed } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { MatSidenavModule } from '@angular/material/sidenav';
import { Header } from './Componentes/header/header';
import { BarraLateral } from './Componentes/barra-lateral/barra-lateral';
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

export class App {
  constructor(private router: Router) { }

  selectedMachine: string = '';
  collapsed = signal(false);
  selectedPrenda: any = null;
  width = computed(() => (this.collapsed() ? 64 : 400));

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
  }
}

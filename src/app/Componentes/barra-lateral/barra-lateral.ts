import { Component, Output, EventEmitter, OnInit } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';


interface MenuItem {
  label: string;
  path: string;
}

@Component({
  selector: 'app-barra-lateral',
  imports: [MatIconModule, RouterModule, CommonModule],
  // HttpClientModule added so this standalone component can perform http requests
  templateUrl: './barra-lateral.html',
  standalone: true,
  styleUrl: './barra-lateral.css',
})

export class BarraLateral implements OnInit {
  @Output() machineSelected = new EventEmitter<string>();
  selectedMachine: string = '';
  userName: string = '';
  machines: string[] = [];

  constructor(private http: HttpClient) { }

  ngOnInit(): void {
    const url = 'https://192.168.2.119:8080/api/turno/All';
    //console.log('Llamada a la API:', url);

    this.http.get<any[]>(url).subscribe({
      next: (res) => {
        //console.log('API call successful. Response:', res);

        // Cargar máquinas únicas
        const values = res
          .map(r => (r.maquina !== undefined && r.maquina !== null) ? r.maquina.toString() : '')
          .filter(v => v);
        this.machines = Array.from(new Set(values));
        //console.log('Máquinas cargadas:', this.machines);

        // Extraer el nombre del programador
        const programador = res.find(r => r.nom); // Filtra el primer objeto que tenga 'programador'
        if (programador && programador.nom) {
          this.userName = programador.nom;
          //console.log('Programador detectado:', this.userName);
        } else {
          console.warn('Nombre del programador no encontrado en la respuesta de la API.');
        }
      },
      error: (err) => {
        console.error('Error fetching turno All for sidebar:', err);
      }
    });
  }

  onClickMachine(machine: string) {
    if (this.selectedMachine === machine) {
      //console.log('[BarraLateral] Máquina seleccionada de nuevo, mostrando las cards...');

      this.machineSelected.emit('');
    } else {
      this.selectedMachine = machine;
      this.machineSelected.emit(machine);
    }
  }
}

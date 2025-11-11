import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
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
  templateUrl: './barra-lateral.html',
  standalone: true,
  styleUrl: './barra-lateral.css',
})

export class BarraLateral{
  @Output() machineSelected = new EventEmitter<string>();
  selectedMachine: string = '';
  userName: string = '';

  machines: string[] = ['530', '933HP', '502HP', '933', '502', '822'];
  constructor(private http: HttpClient) { }

  onClickMachine(machine: string) {
    this.selectedMachine = machine;
    this.machineSelected.emit(machine);
    console.log('Evento emitido');          /* Console log */ 
  }

  /*
  cargarDatos() {
    const url = 'https://192.168.2.119:8080/api/turno/All';
    console.log('Llamada a la API:', url);

    this.http.get<any[]>(url).subscribe({
      next: (res) => {
        console.log('API call successful. Response:', res);

        // Obtener todas las máquinas únicas
        const values = res
          .map(r => (r.maquina !== undefined && r.maquina !== null) ? r.maquina.toString() : '')
          .filter(v => v);
        this.machines = Array.from(new Set(values));
        console.log('Máquinas cargadas:', this.machines);

        // Obtener nombre del usuario
        if (res.length > 0 && res[0].nom) {
          this.userName = res[0].nom;
        } else {
          console.warn('Nombre no encontrado en la respuesta de la API.');
        }
      },
      error: (err) => {
        console.error('Error fetching turno All for sidebar:', err);
      }
    });
  }*/
}

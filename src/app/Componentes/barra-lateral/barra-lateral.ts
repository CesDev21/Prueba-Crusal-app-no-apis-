import { Component, Output, EventEmitter, OnInit } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { CacheService } from '../../cache-service';
import { environment } from '../../../environments/environment.local';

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
  @Output() machineSelected = new EventEmitter<{ machine: string, idusr: number | null, userName: string, idmaq: number | null }>();
  selectedMachine: string = '';
  userName: string = '';
  userId: number | null = null;
  maqId: number | null = null;
  machines: string[] = [];

  constructor(private http: HttpClient, private cache: CacheService) { }
  ngOnInit(): void {
    const url = `${environment.apiUrl}/turno/All`;

    this.http.get<any[]>(url).subscribe({
      next: (res) => {
        const values = res
          .map(r => (r.maquina !== undefined && r.maquina !== null) ? r.maquina.toString() : '')
          .filter(v => v);
        this.machines = Array.from(new Set(values));

        const programador = res.find(r => r.nom && r.idusr);
        if (programador) {
          this.userName = programador.nom;
          this.userId = programador.idusr;
          this.maqId = programador.idmaq;
        } else {
          console.warn('Nombre o idusr no encontrado en la respuesta de la API.');
        }

        this.cache.set('sidebarUser', {
          userName: this.userName,
          userId: this.userId,
          maqId: this.maqId,
          machines: this.machines
        });
      },
      error: (err) => {
        console.error('Error fetching turno All for sidebar:', err);
        console.log('No se pudo conectar con la API en /turno/All. Verifique la URL y el servidor.');
      }
    });
  }

  onClickMachine(machine: string) {
    //console.log('onClickMachine llamado. Máquina clickeada:', machine, 'Máquina seleccionada actualmente:', this.selectedMachine);
    // Siempre emite el evento con los datos de la máquina
    this.selectedMachine = machine;
    this.machineSelected.emit({ machine, idusr: this.userId, userName: this.userName, idmaq: this.maqId });
    //console.log('Evento emitido para mostrar cards de la máquina:', machine);
  }
}

import { Component, Output, EventEmitter, OnInit } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { CacheService } from '../../core/services/cache-service';
import { environment } from '../../environments/environment.local';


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
  isBrowser: boolean = typeof window !== 'undefined';

  constructor(private http: HttpClient, private cache: CacheService) {
    // ...existing code...
    this.isBrowser = typeof window !== 'undefined';
  } 
  
  ngOnInit(): void {
    if (!this.isBrowser) {
      return;
    }

    this.loadMockData();
    return;

    // const url = `${environment.apiUrl}/turno/All`;

    // this.http.get<any[]>(url).subscribe({
    //   next: (res) => {
    //     const values = res
    //       .map(r => (r.maquina !== undefined && r.maquina !== null) ? r.maquina.toString() : '')
    //       .filter(v => v);
    //     this.machines = Array.from(new Set(values));

    //     const programador = res.find(r => r.nom && r.idusr);
    //     if (programador) {
    //       this.userName = programador.nom;
    //       this.userId = programador.idusr;
    //       this.maqId = programador.idmaq;
    //     } else {
    //       console.warn('Nombre o idusr no encontrado en la respuesta de la API.');
    //     }

    //     this.cache.set('sidebarUser', {
    //       userName: this.userName,
    //       userId: this.userId,
    //       maqId: this.maqId,
    //       machines: this.machines
    //     });
    //   },
    //   error: (err) => {
    //     console.error('Error fetching turno All for sidebar:', err);
    //   }
    // });
  }

  private loadMockData(): void {
    // Datos de prueba
    this.machines = ['822', '502HP', '502', '530', '933', '933HP'];
    this.userName = 'Cesar Valentin';
    this.userId = 1;
    this.maqId = 1;

    this.cache.set('sidebarUser', {
      userName: this.userName,
      userId: this.userId,
      maqId: this.maqId,
      machines: this.machines
    });

    console.log('[BarraLateral] Datos mock cargados:', {
      machines: this.machines,
      userName: this.userName,
      userId: this.userId
    });
  }

  onClickMachine(machine: string) {
    this.selectedMachine = machine;
    this.machineSelected.emit({ machine, idusr: this.userId, userName: this.userName, idmaq: this.maqId });
  }
}

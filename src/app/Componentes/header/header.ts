import { Component } from '@angular/core';
import { EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { MatMenuModule, MatMenuTrigger } from '@angular/material/menu';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';


@Component({
  selector: 'app-header',
  imports: [MatToolbarModule, MatIconModule, MatButtonModule, MatDividerModule,
    MatMenuModule, MatSlideToggleModule, CommonModule],
  templateUrl: './header.html',
  standalone: true,
  styleUrl: './header.css',
})

export class Header {
  @Output() onToggle = new EventEmitter<void>();
  @Output() menuToggle = new EventEmitter<void>();

  darkMode = false;
  menuOpened = false;
  userMenuOpen = false;
  isMenuActive = false; // Estado del botón de menú

  toggleUserMenu() {
    this.userMenuOpen = !this.userMenuOpen;
  }

  closeUserMenu() {
    this.userMenuOpen = false;
  }

  toggleDarkMode(checked: boolean) {
    this.darkMode = checked;
  }

  logout() {
    this.closeUserMenu();
  }

  toggleMenu() {
    this.isMenuActive = !this.isMenuActive;
    this.menuToggle.emit();
    //console.log('[Header] Menú Estado:', this.isMenuActive);
  }
}
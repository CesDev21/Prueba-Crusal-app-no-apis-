import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class CacheService {
  private cache = new Map<string, any>();
  private ttl = 5 * 60 * 1000; // 5 minutos

  /** Guardar en caché con fecha de expiración */
  set(key: string, value: any, ttl: number = 10 * 60 * 1000): void {
    const expiry = Date.now() + ttl;
    this.cache.set(key, { value, expiry });
  }

  /** Obtener si no ha expirado */
  get<T>(key: string): T | null {
    const record = this.cache.get(key);
    if (!record) return null;
    if (Date.now() - record.timestamp > this.ttl) {
      this.cache.delete(key);
      return null;
    }
    return record.value;
  }

  /** Limpiar caché total o selectivo */
  clear(): void {
    this.cache.clear();
  }

}

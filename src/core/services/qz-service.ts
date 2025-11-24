import { Injectable } from '@angular/core';

declare var qz: any;

@Injectable({
  providedIn: 'root'
})
export class QzService {

  private loadScript(src: string): Promise<void> {
    return new Promise(async (resolve, reject) => {
      // evita insertar duplicados (soporta tags con data-src y src)
      if (document.querySelector(`script[data-src="${src}"], script[src="${src}"]`)) {
        console.debug('[QzService] script already present:', src);
        return resolve();
      }

      try {
        // Determina si el recurso es cross-origin respecto a la app actual
        let isCrossOrigin = false;
        try {
          const url = new URL(src, location.href);
          isCrossOrigin = url.origin !== location.origin;
        } catch (_) {
          // si URL falla, tratar como relativo / same-origin
          isCrossOrigin = false;
        }

        // Para recursos same-origin (o relativos) hacemos fetch y validamos contenido
        if (!isCrossOrigin) {
          console.debug('[QzService] fetching same-origin script for validation:', src);
          const res = await fetch(src, { cache: 'no-store', mode: 'cors' });
          const ct = (res.headers.get('content-type') || '').toLowerCase();
          const text = await res.text();

          if (ct.includes('text/html') || /<html/i.test(text)) {
            console.warn('[QzService] fetched resource is HTML, not JS:', src);
            return reject(new Error('Fetched resource is not JavaScript: ' + src));
          }

          const s = document.createElement('script');
          s.setAttribute('data-src', src);
          s.async = false;
          s.text = text;
          document.head.appendChild(s);
          console.debug('[QzService] script injected from fetched content (same-origin):', src);
          return resolve();
        }

        // Para resources cross-origin: insertar directamente <script src="..."> para evitar CORS fetch fail
        console.debug('[QzService] inserting cross-origin script tag:', src);
        const s = document.createElement('script');
        s.setAttribute('data-src', src);
        s.src = src;
        s.async = false;
        s.onload = () => {
          console.debug('[QzService] cross-origin script loaded:', src);
          resolve();
        };
        s.onerror = (ev) => {
          console.warn('[QzService] cross-origin script load error:', src, ev);
          reject(new Error('Script load error: ' + src));
        };
        document.head.appendChild(s);
      } catch (err) {
        console.warn('[QzService] error fetching/inserting script:', src, err);
        reject(err);
      }
    });
  }

  private waitForQz(timeout = 10000, interval = 200): Promise<boolean> {
    const start = Date.now();
    console.debug('[QzService] waiting for window.qz, timeout=', timeout);
    return new Promise(resolve => {
      const check = () => {
        if (typeof (window as any).qz !== 'undefined') {
          console.debug('[QzService] window.qz detected');
          return resolve(true);
        }
        if (Date.now() - start >= timeout) {
          console.debug('[QzService] waitForQz timed out');
          return resolve(false);
        }
        setTimeout(check, interval);
      };
      check();
    });
  }

  async ensureQz(): Promise<void> {
    if (typeof (window as any).qz !== 'undefined') return;
    // Intentar localhost (QZ Tray) primero.
    try {
      await this.loadScript('https://localhost:8181/qz-tray.js');
      // damos más tiempo a la inicialización local
      const okLocal = await this.waitForQz(10000, 200);
      if (okLocal) return;
      // si el script se cargó (onload) pero qz no se definió, avisar y esperar al usuario
      console.warn('[QzService] qz script loaded from localhost but window.qz not defined yet. Asegúrate de que la app QZ Tray esté ejecutándose y su certificado fue aceptado.');
    } catch (err) {
      console.warn('[QzService] fallo al cargar qz desde localhost:', err);
    }

    // Fallback CDN (solo si quieres permitir CDN en CSP)
     try {
      await this.loadScript('https://qz.io/js/qz-tray.js');
      if (await this.waitForQz(5000, 200)) return;
    } catch (err) {
      console.warn('[QzService] fallo al cargar qz desde qz.io:', err);
    }

    throw new Error('qz-tray script not available. Asegúrate de QZ Tray en el cliente (https://localhost:8181), haber aceptado el certificado, o de tener /assets/qz-tray.js en tu app.');
  }

  async connect(): Promise<void> {
    await this.ensureQz();
    if (!qz || !qz.websocket || !qz.websocket.connect) {
      throw new Error('qz.websocket.connect no disponible después de cargar el script.');
    }
    return qz.websocket.connect();
  }

  getPrinters(): Promise<string[]> {
    return qz.printers.find();
  }

  printImage(printerName: string, imgBase64: string): Promise<void> {
    const config = qz.configs.create(printerName, {
      scaleContent: false,
      rasterize: true,
      size: { width: 76, height: 52, units: 'mm' }
    });
    return qz.print(config, [
      { type: 'image', format: 'png', data: imgBase64 }
    ]);
  }
}

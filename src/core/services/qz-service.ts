import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
declare var qz: any;

@Injectable({
  providedIn: 'root'
})
export class QzService {

  constructor(private http: HttpClient) { }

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

    // 1. Intentar cargar desde /assets local (el que ya tienes)
    try {
      await this.loadScript('/assets/qz-tray.js');
      const okLocal = await this.waitForQz(5000, 200);
      if (okLocal) {
        console.log('[QzService] qz cargado desde /assets/qz-tray.js');
        return;
      }
    } catch (err) {
      console.warn('[QzService] fallo al cargar qz desde /assets:', err);
    }

    // 2. Intentar localhost (QZ Tray)
    try {
      await this.loadScript('https://localhost:8181/assets/qz-tray.js');
      const okLocalhost = await this.waitForQz(10000, 200);
      if (okLocalhost) {
        console.log('[QzService] qz cargado desde localhost:8181');
        return;
      }
    } catch (err) {
      console.warn('[QzService] fallo al cargar qz desde localhost:', err);
    }

    throw new Error('qz-tray script not available. Asegúrate de tener /assets/qz-tray.js en tu app o QZ Tray corriendo en https://localhost:8181.');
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

  async printImage(printerName: string, imgBase64: string): Promise<void> {
    try {
      console.log('[QzService] 🖨️ Iniciando impresión en sticker 50×76mm...');

      // Convertir mm a pulgadas (50mm = 1.97in, 76mm = 2.99in)
      const config = qz.configs.create(printerName, {
        scaleContent: false,          // Mantener tamaño exacto
        size: {
          width: 1.97,                // 50mm = 1.97 pulgadas
          height: 2.99                // 76mm = 2.99 pulgadas
        },
        units: 'in',
        margins: {
          top: 0.04,                  // 1mm superior (borde)
          right: 0.04,                // 1mm derecho (borde)
          bottom: 0.12,               // 3mm inferior (espacio entre stickers)
          left: 0.04                  // 1mm izquierdo (borde)
        },
        colorType: 'grayscale',
        density: 203,                 // DPI estándar para Xprinter XP-420B
        interpolation: 'bicubic',     // Mejor calidad de imagen
        orientation: 'portrait'       // Orientación vertical (76mm altura)
      });

      const data = [
        {
          type: 'pixel',
          format: 'image',
          flavor: 'base64',
          data: imgBase64,
          options: {
            language: 'ESCPOS',
            dotDensity: 'double'      // Máxima calidad
          }
        },
        '\x1B\x64\x03'                // Feed 3 líneas (espacio entre stickers)
      ];

      await qz.print(config, data);
      console.log('[QzService] ✅ Impresión completada');

    } catch (error) {
      console.error('[QzService] ❌ Error al imprimir:', error);
      throw error;
    }
  }

  async isQzRunning(): Promise<boolean> {
    try {
      await this.connect();
      return true;
    } catch {
      return false;
    }
  }

  async checkAndStartQz(): Promise<void> {
    const isRunning = await this.isQzRunning();
    if (!isRunning) {
      throw new Error(
        'QZ Tray no está ejecutándose. Por favor, inicia QZ Tray desde el menú de aplicaciones o la bandeja del sistema.'
      );
    }
  }

}

/* 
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

    // 1. Intentar cargar desde /assets local (el que ya tienes)
    try {
      await this.loadScript('/assets/qz-tray.js');
      const okLocal = await this.waitForQz(5000, 200);
      if (okLocal) {
        console.log('[QzService] qz cargado desde /assets/qz-tray.js');
        return;
      }
    } catch (err) {
      console.warn('[QzService] fallo al cargar qz desde /assets:', err);
    }

    // 2. Intentar localhost (QZ Tray)
    try {
      await this.loadScript('https://localhost:8181/assets/qz-tray.js');
      const okLocalhost = await this.waitForQz(10000, 200);
      if (okLocalhost) {
        console.log('[QzService] qz cargado desde localhost:8181');
        return;
      }
    } catch (err) {
      console.warn('[QzService] fallo al cargar qz desde localhost:', err);
    }

    throw new Error('qz-tray script not available. Asegúrate de tener /assets/qz-tray.js en tu app o QZ Tray corriendo en https://localhost:8181.');
  }

  async connect(): Promise<void> {
    await this.ensureQz();

    // Verificar si ya existe una conexión activa
    if (qz.websocket.isActive()) {
      console.log('[QzService] ✅ Usando conexión existente con QZ Tray');
      return;
    }

    // Configurar el certificado que ya está en QZ Tray Site Manager
    qz.security.setCertificatePromise((resolve: (cert: string) => void, reject: (err: any) => void) => {
      // Usar el certificado que ya tienes en Site Manager
      const cert = `-----BEGIN CERTIFICATE-----
MIIEGTCCAwGgAwIBAgIJALn5dKCHkqVQMA0GCSqGSIb3DQEBCwUAMIGiMQswCQYD
VQQGEwJVUzELMAkGA1UECAwCTlkxEjAQBgNVBAcMCUNhbmFzdG90YTEbMBkGA1UE
CgwSUVogSW5kdXN0cmllcywgTExDMRswGQYDVQQLDBJRWiBJbmR1c3RyaWVzLCBM
TEMxGzAZBgNVBAMMElFaIEluZHVzdHJpZXMsIExMQzEbMBkGCSqGSIb3DQEJARYM
c3VwcG9ydEBxei5pbzAeFw0xNTAzMTkwMjM4NDVaFw0yNTAzMTYwMjM4NDVaMIGi
MQswCQYDVQQGEwJVUzELMAkGA1UECAwCTlkxEjAQBgNVBAcMCUNhbmFzdG90YTEb
MBkGA1UECgwSUVogSW5kdXN0cmllcywgTExDMRswGQYDVQQLDBJRWiBJbmR1c3Ry
aWVzLCBMTEMxGzAZBgNVBAMMElFaIEluZHVzdHJpZXMsIExMQzEbMBkGCSqGSIb3
DQEJARYMc3VwcG9ydEBxei5pbzCCASIwDQYJKoZIhvcNAQEBBQADggEPADCCAQoC
ggEBANTDgNLUiohl/rQoZ2bTMHVEk1mA020LYhgfWjO0+GsLlbg5SvWVFWkv4ZgP
P1jLmaxu7cgHiUDvJwK/Wz5w0LcJxqLLc7sNF9MRAQywHKZBIGMjEhPq+AkWGjR8
6+a7xQXpU0x9s9lq9SdHoGpNBfG5FbJ0eiLhMGrGQf3aLOgtWu9BW4WcDbcWWMuX
b25v1a+ULc1PdCjMhDjGU4xBwlqRrJYwWd8e8I1zx2HYL4nnY2OYg2PKYY0j5dLf
TzPGcNhACaOJ8ynTDGBjzEH1Wo/GCiMCwbmJPkz5YHpRjkAKSkjJJJ/oXWMEGUQg
z8QNwLGqZNaGPNmQYZv1kVLQrBcCAwEAAaNQME4wHQYDVR0OBBYEFMVzPa/XdW1J
aHzfCNXnmLCkBwrLMB8GA1UdIwQYMBaAFMVzPa/XdW1JaHzfCNXnmLCkBwrLMAwG
A1UdEwQFMAMBAf8wDQYJKoZIhvcNAQELBQADggEBAGjK5+HF8M4DBlQzI4KRQZ2S
4XD+2lDmFRHlnvMn4cElLG1L3UZK+S/RvJ3bKCeVa/IQ6Vg6s7L7FGMTNKJhYH6T
WQpETTFTXfLjVx/25K1z9h2rL2h3kL7bqWwmQBPy9fXKpgTBDMmh0E9uH7qrLST1
uNKLJR5X8SvmLCVBqNrKUKLUGJqKA9h0BZE5eJ+1Mfm8q8Q7SbBTZ3qnqc2/CK6I
bQQa4HB0m8xWMiIQi1F9dCQBHKZCLKqaJmJOjYdPmT6fLvLLEPMkB5rRzPbYmLmE
xE+iBqwCKIXZe2S5rr5WuGLfXCXTdYJxjYjLqL9w9VQb+bYPnAMDPHQBpfJ1Y5M=
-----END CERTIFICATE-----`;
      resolve(cert);
    });

    qz.security.setSignaturePromise((toSign: string): Promise<string> => {
      return new Promise(async (resolve, reject) => {
        try {
          const privateKey = await firstValueFrom(
            this.http.get('/private-key.txt', { responseType: 'text' })  
          );

          // Firmamos con SubtleCrypto
          const crypto = window.crypto || (window as any).msCrypto;
          const encoder = new TextEncoder();
          const keyData = privateKey
            .replace(/-----BEGIN PRIVATE KEY-----/, '')
            .replace(/-----END PRIVATE KEY-----/, '')
            .replace(/\s+/g, '');

          const keyBuffer = Uint8Array.from(atob(keyData), c => c.charCodeAt(0));

          const cryptoKey = await crypto.subtle.importKey(
            'pkcs8',
            keyBuffer,
            { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-512' },
            false,
            ['sign']
          );

          const signature = await crypto.subtle.sign(
            { name: 'RSASSA-PKCS1-v1_5' },
            cryptoKey,
            encoder.encode(toSign)
          );

          resolve(btoa(String.fromCharCode(...new Uint8Array(signature))));
        } catch (err) {
          console.error('[QzService] ❌ Error al firmar:', err);
          reject(err);
        }
      });
    });

    qz.security.setSignatureAlgorithm('SHA512');

    console.log('[QzService] 🔌 Conectando a QZ Tray...');
    return qz.websocket.connect();
  }

  getPrinters(): Promise<string[]> {
    return qz.printers.find();
  }

  async printImage(printerName: string, imgBase64: string): Promise<void> {
    try {
      // Opción 1: Intentar con comandos ESC/POS
      const config = qz.configs.create(printerName);

      await qz.print(config, [
        {
          type: 'pixel',
          format: 'image',
          flavor: 'base64',
          data: imgBase64,
          options: {
            language: 'ESCPOS',
            dotDensity: 'double'
          }
        },
        '\x1D\x56\x00' // Comando de corte
      ]);

      console.log('[QzService] Impresión completada con ESCPOS');
    } catch (error) {
      console.warn('[QzService] Fallo con ESCPOS, intentando método alternativo:', error);

      // Opción 2: Método alternativo sin comandos especiales
      const configAlt = qz.configs.create(printerName, {
        scaleContent: true,
        rasterize: true,
        colorType: 'grayscale',
        size: { width: 3, height: 2, units: 'in' }
      });

      await qz.print(configAlt, [
        {
          type: 'pixel',
          format: 'image',
          flavor: 'base64',
          data: imgBase64
        }
      ]);

      console.log('[QzService] Impresión completada con método alternativo');
    }
  }

  async isQzRunning(): Promise<boolean> {
    try {
      await this.connect();
      return true;
    } catch {
      return false;
    }
  }

  async checkAndStartQz(): Promise<void> {
    const isRunning = await this.isQzRunning();
    if (!isRunning) {
      throw new Error(
        'QZ Tray no está ejecutándose. Por favor, inicia QZ Tray desde el menú de aplicaciones o la bandeja del sistema.'
      );
    }
  }

*/




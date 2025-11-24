import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class WebusbService {

  device: USBDevice | null = null;
  private outEndpoint: number = 1;
  private iface: number | null = null;

  isSupported(): boolean {
    return !!(navigator as any).usb;
  }

  async listGrantedDevices(): Promise<USBDevice[]> {
    if (!this.isSupported()) return [];
    return await (navigator as any).usb.getDevices();
  }

  async requestDevice(vendorId: number): Promise<USBDevice | null> {
    try {
      const device = await (navigator as any).usb.requestDevice({ filters: [{ vendorId }] });
      return device;
    } catch (err) {
      // Si el usuario cancela, se lanza un error
      return null;
    }
  }

  private async ensureOpened(): Promise<void> {
    if (!this.device) throw new Error('No device');
    try {
      await this.device.open();
    } catch (e) {
      // Mensaje claro para el usuario
      throw new Error(
        'Failed to open USB device: ' +
        (e && (e as Error).message ? (e as Error).message : e) +
        '. Esto suele ocurrir si el dispositivo está bloqueado por otra aplicación, driver o pestaña. Cierra todas las aplicaciones que puedan usar la impresora, desconéctala y vuelve a conectarla, y reinicia el navegador si es necesario.'
      );
    }
    // ...existing code...
  }

  async connectDevice(device: USBDevice): Promise<void> {
    if (!this.isSupported()) {
      console.error('[WebUSB] El navegador no soporta WebUSB.');
      throw new Error('WebUSB no soportado');
    }
    this.device = device;
    console.log('[WebUSB] Intentando abrir dispositivo:', device.productName, device.manufacturerName, device.serialNumber);

    try {
      await this.ensureOpened();
      console.log('[WebUSB] Dispositivo abierto correctamente.');
    } catch (err) {
      console.error('[WebUSB] Error al abrir el dispositivo:', err);
      this.device = null;
      throw err;
    }

    try {
      if (!this.device.configuration) {
        try {
          await this.device.selectConfiguration(1);
          console.log('[WebUSB] Configuración seleccionada (1).');
        } catch (cfgErr) {
          console.warn('[WebUSB] No se pudo seleccionar configuración (1):', cfgErr);
        }
      }

      const configs = this.device.configuration?.interfaces || [];
      let endpointFound = false;
      for (const intf of configs) {
        for (const alt of intf.alternates || []) {
          const out = (alt.endpoints || []).find((e: any) => e.direction === 'out');
          if (out) {
            const ifaceNum: number = intf.interfaceNumber;
            this.iface = ifaceNum;
            this.outEndpoint = out.endpointNumber ?? out.endpoint ?? this.outEndpoint;
            try {
              if ((this.device as any).detachKernelDriver) {
                await (this.device as any).detachKernelDriver(ifaceNum);
                console.log(`[WebUSB] Kernel driver detach en interfaz ${ifaceNum}.`);
              }
            } catch (detachErr) {
              console.warn(`[WebUSB] No se pudo detach kernel driver en interfaz ${ifaceNum}:`, detachErr);
            }
            try {
              await (this.device as any).claimInterface(ifaceNum);
              console.log(`[WebUSB] Interfaz ${ifaceNum} reclamada. Endpoint OUT: ${this.outEndpoint}`);
            } catch (claimErr) {
              console.warn(`[WebUSB] No se pudo reclamar la interfaz ${ifaceNum}:`, claimErr);
            }
            endpointFound = true;
            return;
          }
        }
      }

      if (!endpointFound) {
        // fallback: try claim interface 0
        const fallbackIface = 0;
        this.iface = fallbackIface;

        try {
          await (this.device as any).claimInterface(fallbackIface);
          console.log('[WebUSB] Interfaz 0 reclamada como fallback.');
        } catch (fallbackErr) {
          console.warn('[WebUSB] No se pudo reclamar la interfaz 0 como fallback:', fallbackErr);
        }
      }
    } catch (err) {
      console.error('[WebUSB] Error en la configuración o reclamación de interfaz:', err);
      this.device = null;
      throw err;
    }
  }

  async closeDevice(): Promise<void> {
    if (!this.device) return;
    try {
      if (this.iface !== null) {
        try { await this.device.releaseInterface(this.iface); } catch { /* ignore */ }
      }
      try { await this.device.close(); } catch { /* ignore */ }
    } finally {
      this.device = null;
      this.iface = null;
      this.outEndpoint = 1;
    }
  }

  async sendData(data: Uint8Array, endpoint?: number, chunkSize = 64 * 1024): Promise<void> {
    if (!this.device) throw new Error('Dispositivo no conectado');
    // asegurar apertura y claim antes de transferir
    await this.ensureOpened();

    const ep = endpoint ?? this.outEndpoint;
    for (let offset = 0; offset < data.length; offset += chunkSize) {
      const chunk = data.subarray(offset, offset + chunkSize);
      try {
        await (this.device as any).transferOut(ep, chunk);
      } catch (err) {
        // si transferOut falla por estado inválido, transformar a error claro
        throw new Error('transferOut failed: ' + (err && (err as Error).message ? (err as Error).message : err));
      }
    }
  }

  async sendBase64(base64: string, endpoint?: number): Promise<void> {

    const match = base64.match(/data:.*;base64,(.*)$/);
    const b64 = match ? match[1] : base64;
    const raw = atob(b64);
    const u8 = new Uint8Array(raw.length);
    for (let i = 0; i < raw.length; i++) u8[i] = raw.charCodeAt(i);
    await this.sendData(u8, endpoint);
  }

  async printText(text: string, endpoint?: number): Promise<void> {
    const bytes = new TextEncoder().encode(text);
    await this.sendData(bytes, endpoint);
  }
}
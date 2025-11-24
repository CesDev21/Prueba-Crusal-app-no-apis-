import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class WebusbService {

  device: any = null;

  async requestDevice(vendorId: number, productId: number) {
    try {
      const usb = (navigator as any).usb;
      this.device = await usb.requestDevice({
        filters: [{ vendorId, productId }]
      });

      await this.device.open();
      await this.device.selectConfiguration(1);
      await this.device.claimInterface(0);

      console.log('Impresora conectada', this.device);

    } catch (err) {
      console.error('Error conectando impresora WebUSB', err);
    }
  }

  async sendData(data: Uint8Array) {
    if (!this.device) throw new Error('Dispositivo no conectado');
    await this.device.transferOut(1, data); // Endpoint 1 normalmente
    console.log('Datos enviados a la impresora');
  }
}

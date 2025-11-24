import { Injectable } from '@angular/core';

declare var qz: any;

@Injectable({
  providedIn: 'root'
})
export class QzService {

  connect(): Promise<void> {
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

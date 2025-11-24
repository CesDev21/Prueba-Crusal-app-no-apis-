interface Navigator {
  usb: any; // O puedes declarar métodos específicos si quieres
}

interface USBDevice {
  open(): Promise<void>;
  close(): Promise<void>;
  configuration: any;
  selectConfiguration(configurationValue: number): Promise<void>;
  claimInterface(interfaceNumber: number): Promise<void>;
  transferOut(endpointNumber: number, data: BufferSource): Promise<void>;
  releaseInterface(interfaceNumber: number): Promise<void>;
  productName: string;
  manufacturerName: string;
  serialNumber: string;
}

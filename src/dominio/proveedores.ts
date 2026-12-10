import type { CondicionCompra, TipoFlete, TipoProveedor } from './opciones'

export interface DireccionProveedor {
  calleAltura: string
  barrioZona: string
  provincia: string
}

export interface ContactoProveedor {
  id: string
  proveedorId: string
  empresa: string
  nombreApellido: string
  areaCargo: string
  telefono: string
  celular: string
  email: string
}

export interface Proveedor {
  id: string
  nombreFantasia: string
  razonSocial: string
  cuit: string
  descripcion: string
  tipo: TipoProveedor
  condicionHabitual: CondicionCompra
  diasEcheq: number | null
  flete: TipoFlete
  direccion: DireccionProveedor
  contactosIds: string[]
}
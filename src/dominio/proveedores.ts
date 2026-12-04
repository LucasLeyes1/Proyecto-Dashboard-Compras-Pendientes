export type TipoProveedor = 'Mercadería' | 'Insumos' | 'Servicio'

export type CondicionCompra =
  | 'Echeq'
  | 'Transferencia'
  | 'Efectivo'
  | 'Efectivo/Transferencia'
  | 'Efectivo/Echeq'

export type TipoFlete = 'Propio' | 'Terciarizado' | 'Nuestro'

export interface DireccionProveedor {
  calleAltura: string
  barrioZona: string
  provincia: string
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

export const TIPOS_PROVEEDOR: TipoProveedor[] = [
  'Mercadería',
  'Insumos',
  'Servicio'
]

export const CONDICIONES_COMPRA: CondicionCompra[] = [
  'Transferencia',
  'Efectivo',
  'Echeq',
  'Efectivo/Transferencia',
  'Efectivo/Echeq'
]

export const TIPOS_FLETE: TipoFlete[] = [
  'Propio',
  'Terciarizado',
  'Nuestro'
]
export const TIPOS_RUBRO = [
  'Mercadería',
  'Insumos',
  'Servicios'
] as const

export type TipoRubro = (typeof TIPOS_RUBRO)[number]
export type TipoCompra = TipoRubro
export type TipoProveedor = TipoRubro

export const ESTADOS_COMPRA = [
  'Pendiente',
  'Pedido',
  'Pagado sin Entregar',
  'Entregado sin Pagar',
  'Finalizada',
  'Cancelada'
] as const

export type EstadoCompra = (typeof ESTADOS_COMPRA)[number]

export const METODOS_PAGO = [
  'Transferencia',
  'Efectivo',
  'Echeq',
  'Efectivo/Transferencia',
  'Efectivo/Echeq'
] as const

export const CONDICIONES_COMPRA = METODOS_PAGO

export type MetodoPago = (typeof METODOS_PAGO)[number]
export type CondicionCompra = MetodoPago

export const TIPOS_FLETE = [
  'Proveedor',
  'Tercero',
  'Nuestro'
] as const

export type TipoFlete = (typeof TIPOS_FLETE)[number]

export const METODOS_CON_MONTO_A: readonly MetodoPago[] = [
  'Transferencia',
  'Echeq',
  'Efectivo/Transferencia',
  'Efectivo/Echeq'
]

export const METODOS_CON_MONTO_B: readonly MetodoPago[] = [
  'Efectivo',
  'Efectivo/Transferencia',
  'Efectivo/Echeq'
]
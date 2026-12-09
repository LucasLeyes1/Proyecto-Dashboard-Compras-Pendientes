import type { Compra, TipoCompra } from '../services/excelService'

export type { Compra, TipoCompra }
export type MetodoPago = Compra['formaPago']

export const METODOS_PAGO = [
  'Transferencia',
  'Efectivo',
  'Cheque',
  'efectivo/transferencia',
  'efectivo/cheque'
]


export type TipoProveedor = 'Mercadería' | 'Insumos' | 'Servicios'
export const TIPOS_PROVEEDOR: TipoProveedor[] = [
  'Mercadería',
  'Insumos',
  'Servicios'
]
export type { Compra, TipoCompra } from '../services/excelService'

export const METODOS_PAGO = [
  'Transferencia',
  'Efectivo',
  'Cheque',
  'efectivo/transferencia',
  'efectivo/cheque'
]

export const ESTADOS_COMPRA = [
  'Pendiente',
  'Pedido',
  'Pagado sin Entregar',
  'Entregado sin Pagar',
  'Finalizada',
  'Cancelada'
]

export const TIPOS_COMPRA = [
  'Mercadería',
  'Insumos'
]
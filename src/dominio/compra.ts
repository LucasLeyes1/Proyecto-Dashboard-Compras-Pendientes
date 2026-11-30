export type TipoCompra = 'Mercadería' | 'Insumos' | null;

export const METODOS_PAGO = [
  'Transferencia',
  'Efectivo',
  'Tarjeta',
  'Cheque',
  'Cuenta Corriente',
  null
] as const;

export type MetodoPago = (typeof METODOS_PAGO)[number];

export class Compra{
    nCompra:number | null
    proveedor: string
    tipo: TipoCompra
    monto:number
    metodoPago: MetodoPago | null
    compra: string
    fechaPedido: Date | null
    fechaEntrega: Date | null
    fechaPago: Date | null
    estado: string

    constructor(
        nCompra=null,
        proveedor='',
        tipo=null,
        monto=0,
        metodoPago=null,
        compra='',
        fechaPedido=new Date(),
        fechaEntrega=new Date(),
        fechaPago=new Date(),
        estado=''
    ){
        this.nCompra=nCompra
        this.proveedor=proveedor
        this.tipo=tipo
        this.monto=monto
        this.metodoPago=metodoPago
        this.compra=compra
        this.fechaPedido=fechaPedido
        this.fechaEntrega=fechaEntrega
        this.fechaPago=fechaPago
        this.estado=estado
    }

}
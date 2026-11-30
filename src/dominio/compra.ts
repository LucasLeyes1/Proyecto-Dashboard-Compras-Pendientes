export type TipoCompra = 'Mercadería' | 'Insumos' | null;

export class Compra{
    nCompra:number | null
    proveedor: string
    tipo: TipoCompra
    monto:number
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
        this.compra=compra
        this.fechaPedido=fechaPedido
        this.fechaEntrega=fechaEntrega
        this.fechaPago=fechaPago
        this.estado=estado
    }

}
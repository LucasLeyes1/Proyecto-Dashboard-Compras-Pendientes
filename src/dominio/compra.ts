// import { constructor } from "react";

export class Compra{
    nCompra:number | null
    proveedor: string
    monto:number
    compra: string
    fechaPedido: Date | null;
    fechaEntrega: Date | null;
    fechaPago: Date | null;
    estado: string

    constructor(
        nCompra=null,
        proveedor='',
        monto=0,
        compra='',
        fechaPedido=new Date(),
        fechaEntrega=new Date(),
        fechaPago=new Date(),
        estado=''
    ){
        this.nCompra=nCompra
        this.proveedor=proveedor
        this.monto=monto
        this.compra=compra
        this.fechaPedido=fechaPedido
        this.fechaEntrega=fechaEntrega
        this.fechaPago=fechaPago
        this.estado=estado
    }

}
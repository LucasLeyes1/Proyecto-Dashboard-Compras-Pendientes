import {Compra} from '../dominio/compra';

export const comprasMock: Compra[] = [
    {nCompra: 170,proveedor: 'xantana',tipo: 'Mercadería',monto: 1000,metodoPago: 'Efectivo',compra: 'clara de huevo',fechaPedido: new Date('2026-11-04'),fechaEntrega: new Date('2026-11-05'),fechaPago: new Date('2026-11-06'),estado: 'Pendiente'},
    {nCompra: 171,proveedor: 'caupolican',tipo: 'Insumos',monto: 2000,metodoPago: 'Transferencia',compra: 'arroz negro, arroz 00000, mix arroz',fechaPedido: new Date('2026-12-04'),fechaEntrega: new Date('2026-12-05'),fechaPago: new Date('2026-12-06'),estado: 'Entregado'},
    {nCompra: 172,proveedor: 'argenfrut',tipo: 'Insumos',monto: 3000,metodoPago: 'Cheque',compra: 'chocolates, almendras c choco, mani con choco',fechaPedido: new Date('2026-10-04'),fechaEntrega: new Date('2026-10-05'),fechaPago: new Date('2026-10-06'),estado: 'Entregado'}
];
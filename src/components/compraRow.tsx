import { Table } from '@chakra-ui/react'
import { Compra } from '../dominio/compra'
import EstadoSelect from './estadoSelect'
import FechaInput from './fechaInput'
interface CompraRowProps {
  compra: Compra;
}

export default function CompraRow({ compra }: CompraRowProps) {
  return (
<Table.Row>
      <Table.Cell >{compra.nCompra}</Table.Cell>
      <Table.Cell>{compra.proveedor}</Table.Cell>
      <Table.Cell textAlign="right" whiteSpace="nowrap">
        $ {Number(compra.monto ?? 0).toLocaleString('es-AR', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}
      </Table.Cell>
      <Table.Cell>{compra.compra}</Table.Cell>
      <Table.Cell><FechaInput fechaInicial={compra.fechaPedido} /></Table.Cell>
      <Table.Cell><FechaInput fechaInicial={compra.fechaEntrega} /></Table.Cell>
      <Table.Cell><FechaInput fechaInicial={compra.fechaPago} /></Table.Cell>
      <Table.Cell>
        <EstadoSelect estadoActual={compra.estado} />
      </Table.Cell>
    </Table.Row>
  );
}
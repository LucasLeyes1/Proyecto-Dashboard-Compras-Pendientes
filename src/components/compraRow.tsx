import { Table } from '@chakra-ui/react'
import { Compra } from '../dominio/compra'
import EstadoSelect from './estadoSelect'
import FechaInput from './fechaInput'
import Botones from './botones'
import { CambioObserver } from '../dominio/cambioObserver'
import { useState } from 'react'
interface CompraRowProps {
  compra: Compra;
}

export default function CompraRow({ compra }: CompraRowProps) {
  const [borrador, setBorrador] = useState<Compra>(compra);
  const [hayCambios, setHayCambios] = useState<boolean>(false);

  // Se instancia y suscribe una sola vez al montar la fila (sin useEffect)
  const [observer] = useState<CambioObserver>(() => {
    const obs = new CambioObserver();
    obs.suscribir(() => setHayCambios(true));
    return obs;
  });

  const registrarCambio = <K extends keyof Compra>(
    campo: K,
    valor: Compra[K]
  ) => {
    setBorrador((prev) => ({ ...prev, [campo]: valor }));
    observer.notificar();
  }




  return (
<Table.Row>
      <Table.Cell fontWeight="bold"># {compra.nCompra}</Table.Cell>
      <Table.Cell>{compra.proveedor}</Table.Cell>
      <Table.Cell textAlign="right" whiteSpace="nowrap">
        $ {Number(compra.monto ?? 0).toLocaleString('es-AR', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}
      </Table.Cell>
      <Table.Cell>{compra.compra}</Table.Cell>
      <Table.Cell><FechaInput fechaInicial={compra.fechaPedido}
            onCambiarFecha={(nuevaFecha) =>
            registrarCambio('fechaPedido', nuevaFecha)
          } /></Table.Cell>
      <Table.Cell><FechaInput fechaInicial={compra.fechaEntrega}
            onCambiarFecha={(nuevaFecha) =>
            registrarCambio('fechaEntrega', nuevaFecha)
          } /></Table.Cell>
      <Table.Cell><FechaInput fechaInicial={compra.fechaPago}
            onCambiarFecha={(nuevaFecha) =>
            registrarCambio('fechaPago', nuevaFecha)
          } /></Table.Cell>
      <Table.Cell>
        <EstadoSelect estadoActual={compra.estado} 
            onCambiarEstado={(nuevoEstado) => {
            if (nuevoEstado) {
              registrarCambio('estado', nuevoEstado);
            }
          }}/>
      </Table.Cell>
      <Table.Cell><Botones puedeActualizar={hayCambios}/></Table.Cell>
    </Table.Row>
  );
}
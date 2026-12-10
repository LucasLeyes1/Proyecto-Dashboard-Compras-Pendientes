import { useState } from 'react'
import { Badge, Table, VStack } from '@chakra-ui/react'
import type { Compra } from '../dominio/compra'
import { CambioObserver } from '../dominio/cambioObserver'
import { METODOS_PAGO, type MetodoPago } from '../dominio/opciones'
import AccionesCompra from './botones'
import CeldaEditable from './celdaEditable'
import EstadoSelect from './estadoSelect'
import FechaInput from './fechaInput'
import MetodoPagoSelect from './metodoPagoSelect'

interface CompraRowProps {
  compra: Compra
  onActualizar: (compraActualizada: Compra) => Promise<void> | void
  onEliminar: (nCompra: number | null) => void
}

const obtenerColorRubro = (tipo: Compra['tipo']): string => {
  if (tipo === 'Mercadería') return 'purple'
  if (tipo === 'Insumos') return 'orange'
  return 'teal'
}

export default function CompraRow({
  compra,
  onEliminar,
  onActualizar
}: CompraRowProps) {
  const [borrador, setBorrador] = useState<Compra>(compra)
  const [hayCambios, setHayCambios] = useState<boolean>(false)

  // Se instancia y suscribe una sola vez al montar la fila (sin useEffect)
  const [observer] = useState<CambioObserver>(() => {
    const obs = new CambioObserver()
    obs.suscribir(() => setHayCambios(true))
    return obs
  })

  const registrarCambio = <K extends keyof Compra>(
    campo: K,
    valor: Compra[K]
  ) => {
    setBorrador((prev) => ({ ...prev, [campo]: valor }))
    observer.notificar()
  }

  const handleActualizar = async () => {
    await onActualizar(borrador)
    setHayCambios(false)
  }

  const metodoPagoActual: MetodoPago =
    METODOS_PAGO.find(
      (m) => m.toLowerCase() === (borrador.formaPago || '').trim().toLowerCase()
    ) ?? (borrador.formaPago as MetodoPago)

  return (
    <Table.Row>
      <Table.Cell fontWeight="bold"># {compra.nCompra}</Table.Cell>
      <Table.Cell>
        <CeldaEditable
          valorInicial={borrador.proveedor}
          onConfirmar={(nuevoValor) =>
            registrarCambio('proveedor', nuevoValor.trim())
          }
        />
      </Table.Cell>
      <Table.Cell>
        <Badge colorPalette={obtenerColorRubro(compra.tipo)} variant="subtle">
          {compra.tipo}
        </Badge>
      </Table.Cell>
      <Table.Cell>
        <VStack alignItems="flex-end" gap={1}>
          <CeldaEditable
            valorInicial={borrador.monto ?? 0}
            tipo="number"
            textAlign="right"
            formatear={(val) =>
              `$ ${Number(val || 0).toLocaleString('es-AR', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
              })}`
            }
            onConfirmar={(nuevoValor) =>
              registrarCambio('monto', Number(nuevoValor) || 0)
            }
          />

          <MetodoPagoSelect
            metodoActual={metodoPagoActual}
            onCambiarMetodo={(nuevoMetodo) =>
              registrarCambio('formaPago', nuevoMetodo)
            }
          />
        </VStack>
      </Table.Cell>
      <Table.Cell>
        <CeldaEditable
          valorInicial={borrador.detalle}
          maxW="180px"
          multilinea
          onConfirmar={(nuevoValor) =>
            registrarCambio('detalle', nuevoValor.trim())
          }
        />
      </Table.Cell>
      <Table.Cell>
        <FechaInput
          fechaInicial={compra.fechaPedido}
          onCambiarFecha={(nuevaFecha) =>
            registrarCambio('fechaPedido', nuevaFecha)
          }
        />
      </Table.Cell>
      <Table.Cell>
        <FechaInput
          fechaInicial={compra.fechaEntrega}
          onCambiarFecha={(nuevaFecha) =>
            registrarCambio('fechaEntrega', nuevaFecha)
          }
        />
      </Table.Cell>
      <Table.Cell>
        <FechaInput
          fechaInicial={compra.fechaPago}
          onCambiarFecha={(nuevaFecha) =>
            registrarCambio('fechaPago', nuevaFecha)
          }
        />
      </Table.Cell>
      <Table.Cell>
        <EstadoSelect
          estadoActual={compra.estado}
          onCambiarEstado={(nuevoEstado) => {
            if (nuevoEstado) {
              registrarCambio('estado', nuevoEstado)
            }
          }}
        />
      </Table.Cell>
      <Table.Cell>
        <AccionesCompra
          puedeActualizar={hayCambios}
          nCompra={compra.nCompra}
          proveedor={compra.proveedor}
          onActualizar={handleActualizar}
          onEliminar={() => onEliminar(compra.nCompra)}
        />
      </Table.Cell>
    </Table.Row>
  )
}
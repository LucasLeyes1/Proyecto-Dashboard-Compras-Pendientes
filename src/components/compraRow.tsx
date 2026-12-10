import { useState } from 'react'
import { Badge, Table, VStack, HStack, Text } from '@chakra-ui/react'
import type { Compra } from '../dominio/compra'
import { CambioObserver } from '../dominio/cambioObserver'
import {
  METODOS_CON_MONTO_A,
  METODOS_CON_MONTO_B,
  METODOS_PAGO,
  type MetodoPago
} from '../dominio/opciones'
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

const formatearMoneda = (val: string | number): string =>
  `$ ${Number(val || 0).toLocaleString('es-AR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`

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

  const habilitaMontoA = METODOS_CON_MONTO_A.includes(metodoPagoActual)
  const habilitaMontoB = METODOS_CON_MONTO_B.includes(metodoPagoActual)

  return (
    <Table.Row>
      <Table.Cell fontWeight="bold" whiteSpace="nowrap">
        #{compra.nCompra}
      </Table.Cell>

      <Table.Cell maxW="140px">
        <VStack alignItems="flex-start" gap={0.5}>
          <CeldaEditable
            valorInicial={borrador.proveedor}
            onConfirmar={(nuevoValor) =>
              registrarCambio('proveedor', nuevoValor.trim())
            }
          />
          <Badge colorPalette={obtenerColorRubro(compra.tipo)} variant="subtle">
            {compra.tipo}
          </Badge>
        </VStack>
      </Table.Cell>

      <Table.Cell>
        <MetodoPagoSelect
          metodoActual={metodoPagoActual}
          width="112px"
          onCambiarMetodo={(nuevoMetodo) =>
            registrarCambio('formaPago', nuevoMetodo)
          }
        />
      </Table.Cell>

      <Table.Cell textAlign="right" whiteSpace="nowrap">
        <VStack alignItems="stretch" gap={0.5}>
          <HStack justifyContent="space-between" gap={1}>
            <Text
              fontSize="xs"
              fontWeight="bold"
              color={habilitaMontoA ? 'gray.700' : 'gray.400'}
            >
              A
            </Text>
            {habilitaMontoA ? (
              <CeldaEditable
                valorInicial={borrador.monto ?? 0}
                tipo="number"
                textAlign="right"
                formatear={formatearMoneda}
                onConfirmar={(nuevoValor) =>
                  registrarCambio('monto', Number(nuevoValor) || 0)
                }
              />
            ) : (
              <Text
                fontSize="sm"
                color="gray.400"
                cursor="not-allowed"
                userSelect="none"
              >
                {formatearMoneda(borrador.monto ?? 0)}
              </Text>
            )}
          </HStack>

          <HStack justifyContent="space-between" gap={1}>
            <Text
              fontSize="xs"
              fontWeight="bold"
              color={habilitaMontoB ? 'gray.700' : 'gray.400'}
            >
              B
            </Text>
            {habilitaMontoB ? (
              <CeldaEditable
                valorInicial={borrador.montoEfectivo ?? 0}
                tipo="number"
                textAlign="right"
                formatear={formatearMoneda}
                onConfirmar={(nuevoValor) =>
                  registrarCambio('montoEfectivo', Number(nuevoValor) || 0)
                }
              />
            ) : (
              <Text
                fontSize="sm"
                color="gray.400"
                cursor="not-allowed"
                userSelect="none"
              >
                {formatearMoneda(borrador.montoEfectivo ?? 0)}
              </Text>
            )}
          </HStack>
        </VStack>
      </Table.Cell>

      <Table.Cell maxW="130px">
        <CeldaEditable
          valorInicial={borrador.detalle}
          maxW="130px"
          multilinea
          onConfirmar={(nuevoValor) =>
            registrarCambio('detalle', nuevoValor.trim())
          }
        />
      </Table.Cell>

      <Table.Cell>
        <VStack alignItems="stretch" gap={0.5}>
          <HStack gap={1}>
            <Text fontSize="xs" fontWeight="bold" color="gray.700">
              P
            </Text>
            <FechaInput
              fechaInicial={borrador.fechaPedido}
              onCambiarFecha={(nuevaFecha) =>
                registrarCambio('fechaPedido', nuevaFecha)
              }
            />
          </HStack>

          <HStack gap={1}>
            <Text fontSize="xs" fontWeight="bold" color="gray.700">
              E
            </Text>
            <FechaInput
              fechaInicial={borrador.fechaEntrega}
              onCambiarFecha={(nuevaFecha) =>
                registrarCambio('fechaEntrega', nuevaFecha)
              }
            />
          </HStack>
        </VStack>
      </Table.Cell>

      <Table.Cell>
        <VStack alignItems="stretch" gap={0.5}>
          <HStack gap={1}>
            <Text
              fontSize="xs"
              fontWeight="bold"
              color={habilitaMontoA ? 'gray.700' : 'gray.400'}
            >
              A
            </Text>
            <FechaInput
              fechaInicial={borrador.fechaComprobante}
              disabled={!habilitaMontoA}
              onCambiarFecha={(nuevaFecha) =>
                registrarCambio('fechaComprobante', nuevaFecha)
              }
            />
          </HStack>

          <HStack gap={1}>
            <Text
              fontSize="xs"
              fontWeight="bold"
              color={habilitaMontoB ? 'gray.700' : 'gray.400'}
            >
              B
            </Text>
            <FechaInput
              fechaInicial={borrador.fechaComprobanteEfectivo}
              disabled={!habilitaMontoB}
              onCambiarFecha={(nuevaFecha) =>
                registrarCambio('fechaComprobanteEfectivo', nuevaFecha)
              }
            />
          </HStack>
        </VStack>
      </Table.Cell>

      <Table.Cell>
        <VStack alignItems="stretch" gap={0.5}>
          <HStack gap={1}>
            <Text
              fontSize="xs"
              fontWeight="bold"
              color={habilitaMontoA ? 'gray.700' : 'gray.400'}
            >
              A
            </Text>
            <FechaInput
              fechaInicial={borrador.fechaPago}
              disabled={!habilitaMontoA}
              onCambiarFecha={(nuevaFecha) =>
                registrarCambio('fechaPago', nuevaFecha)
              }
            />
          </HStack>

          <HStack gap={1}>
            <Text
              fontSize="xs"
              fontWeight="bold"
              color={habilitaMontoB ? 'gray.700' : 'gray.400'}
            >
              B
            </Text>
            <FechaInput
              fechaInicial={borrador.fechaPagoEfectivo}
              disabled={!habilitaMontoB}
              onCambiarFecha={(nuevaFecha) =>
                registrarCambio('fechaPagoEfectivo', nuevaFecha)
              }
            />
          </HStack>
        </VStack>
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
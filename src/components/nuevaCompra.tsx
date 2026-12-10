import { useState } from 'react'
import {
  Button,
  Dialog,
  Field,
  Grid,
  HStack,
  Input,
  NativeSelect,
  Portal,
  SimpleGrid,
  VStack
} from '@chakra-ui/react'
import type { Compra } from '../dominio/compra'
import {
  ESTADOS_COMPRA,
  METODOS_CON_MONTO_A,
  METODOS_CON_MONTO_B,
  METODOS_PAGO,
  TIPOS_RUBRO,
  type EstadoCompra,
  type MetodoPago,
  type TipoCompra
} from '../dominio/opciones'

interface FormularioCompraProps {
  siguienteNCompra: number
  onGuardar: (nuevaCompra: Compra) => Promise<void> | void
  onCerrar: () => void
}

export default function FormularioCompra({
  siguienteNCompra,
  onGuardar,
  onCerrar
}: FormularioCompraProps) {
  const [nCompra, setNCompra] = useState<string>(String(siguienteNCompra))
  const [proveedor, setProveedor] = useState<string>('')
  const [tipo, setTipo] = useState<TipoCompra>(TIPOS_RUBRO[0])
  const [metodoPago, setMetodoPago] = useState<MetodoPago>(METODOS_PAGO[0])
  const [monto, setMonto] = useState<string>('')
  const [montoEfectivo, setMontoEfectivo] = useState<string>('')
  const [detalle, setDetalle] = useState<string>('')
  const [fechaPedido, setFechaPedido] = useState<string>('')
  const [fechaComprobante, setFechaComprobante] = useState<string>('')
  const [fechaComprobanteEfectivo, setFechaComprobanteEfectivo] =
    useState<string>('')
  const [estado, setEstado] = useState<EstadoCompra>(ESTADOS_COMPRA[0])
  const [guardando, setGuardando] = useState<boolean>(false)

  const habilitaMontoA = METODOS_CON_MONTO_A.includes(metodoPago)
  const habilitaMontoB = METODOS_CON_MONTO_B.includes(metodoPago)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!proveedor.trim()) return

    const nuevaCompra: Compra = {
      id: '',
      nCompra: nCompra.trim() === '' ? null : Number(nCompra),
      proveedor: proveedor.trim().toUpperCase(),
      tipo,
      monto: habilitaMontoA ? Number(monto) || 0 : 0,
      montoEfectivo: habilitaMontoB ? Number(montoEfectivo) || 0 : 0,
      formaPago: metodoPago,
      detalle: detalle.trim(),
      fechaPedido,
      fechaEntrega: '',
      fechaComprobante: habilitaMontoA ? fechaComprobante : '',
      fechaComprobanteEfectivo: habilitaMontoB ? fechaComprobanteEfectivo : '',
      fechaPago: '',
      fechaPagoEfectivo: '',
      estado
    }

    try {
      setGuardando(true)
      await onGuardar(nuevaCompra)
    } finally {
      setGuardando(false)
    }
  }

  return (
    <Dialog.Root
      open={true}
      onOpenChange={(e) => {
        if (!e.open && !guardando) onCerrar()
      }}
      placement="center"
      size="md"
    >
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content as="form" onSubmit={handleSubmit}>
            <Dialog.Header>
              <Dialog.Title>Nueva Compra</Dialog.Title>
            </Dialog.Header>

            <Dialog.Body>
              <VStack gap={3.5} alignItems="stretch">
                <Grid templateColumns="105px 1fr" gap={3}>
                  <Field.Root>
                    <Field.Label fontSize="sm">N° Compra</Field.Label>
                    <Input
                      type="number"
                      size="sm"
                      value={nCompra}
                      onChange={(e) => setNCompra(e.target.value)}
                    />
                  </Field.Root>

                  <Field.Root required>
                    <Field.Label fontSize="sm">Proveedor</Field.Label>
                    <Input
                      size="sm"
                      placeholder="Nombre del proveedor"
                      value={proveedor}
                      onChange={(e) => setProveedor(e.target.value)}
                    />
                  </Field.Root>
                </Grid>

                <Field.Root>
                  <Field.Label fontSize="sm">Tipo</Field.Label>
                  <NativeSelect.Root size="sm">
                    <NativeSelect.Field
                      value={tipo}
                      onChange={(e) => setTipo(e.target.value as TipoCompra)}
                    >
                      {TIPOS_RUBRO.map((opcion) => (
                        <option key={opcion} value={opcion}>
                          {opcion}
                        </option>
                      ))}
                    </NativeSelect.Field>
                    <NativeSelect.Indicator />
                  </NativeSelect.Root>
                </Field.Root>

                <Field.Root>
                  <Field.Label fontSize="sm">Método de pago</Field.Label>
                  <NativeSelect.Root size="sm">
                    <NativeSelect.Field
                      value={metodoPago}
                      onChange={(e) =>
                        setMetodoPago(e.target.value as MetodoPago)
                      }
                    >
                      {METODOS_PAGO.map((opcion) => (
                        <option key={opcion} value={opcion}>
                          {opcion}
                        </option>
                      ))}
                    </NativeSelect.Field>
                    <NativeSelect.Indicator />
                  </NativeSelect.Root>
                </Field.Root>

                <SimpleGrid columns={2} gap={3}>
                  <Field.Root disabled={!habilitaMontoA}>
                    <Field.Label fontSize="sm">Monto (A)</Field.Label>
                    <Input
                      type="number"
                      step="0.01"
                      size="sm"
                      placeholder="0.00"
                      disabled={!habilitaMontoA}
                      value={habilitaMontoA ? monto : ''}
                      onChange={(e) => setMonto(e.target.value)}
                    />
                  </Field.Root>

                  <Field.Root disabled={!habilitaMontoB}>
                    <Field.Label fontSize="sm">Monto (B)</Field.Label>
                    <Input
                      type="number"
                      step="0.01"
                      size="sm"
                      placeholder="0.00"
                      disabled={!habilitaMontoB}
                      value={habilitaMontoB ? montoEfectivo : ''}
                      onChange={(e) => setMontoEfectivo(e.target.value)}
                    />
                  </Field.Root>
                </SimpleGrid>

                <Field.Root>
                  <Field.Label fontSize="sm">Detalle</Field.Label>
                  <Input
                    size="sm"
                    placeholder="Descripción de la compra"
                    value={detalle}
                    onChange={(e) => setDetalle(e.target.value)}
                  />
                </Field.Root>

                <SimpleGrid columns={3} gap={2.5}>
                  <Field.Root>
                    <Field.Label fontSize="xs">Fecha Pedido</Field.Label>
                    <Input
                      type="date"
                      size="sm"
                      px={2}
                      fontSize="xs"
                      value={fechaPedido}
                      onChange={(e) => setFechaPedido(e.target.value)}
                    />
                  </Field.Root>

                  <Field.Root disabled={!habilitaMontoA}>
                    <Field.Label fontSize="xs">Comprobante A</Field.Label>
                    <Input
                      type="date"
                      size="sm"
                      px={2}
                      fontSize="xs"
                      disabled={!habilitaMontoA}
                      value={habilitaMontoA ? fechaComprobante : ''}
                      onChange={(e) => setFechaComprobante(e.target.value)}
                    />
                  </Field.Root>

                  <Field.Root disabled={!habilitaMontoB}>
                    <Field.Label fontSize="xs">Comprobante B</Field.Label>
                    <Input
                      type="date"
                      size="sm"
                      px={2}
                      fontSize="xs"
                      disabled={!habilitaMontoB}
                      value={habilitaMontoB ? fechaComprobanteEfectivo : ''}
                      onChange={(e) =>
                        setFechaComprobanteEfectivo(e.target.value)
                      }
                    />
                  </Field.Root>
                </SimpleGrid>

                <Field.Root>
                  <Field.Label fontSize="sm">Estado</Field.Label>
                  <NativeSelect.Root size="sm">
                    <NativeSelect.Field
                      value={estado}
                      onChange={(e) =>
                        setEstado(e.target.value as EstadoCompra)
                      }
                    >
                      {ESTADOS_COMPRA.map((opcion) => (
                        <option key={opcion} value={opcion}>
                          {opcion}
                        </option>
                      ))}
                    </NativeSelect.Field>
                    <NativeSelect.Indicator />
                  </NativeSelect.Root>
                </Field.Root>
              </VStack>
            </Dialog.Body>

            <Dialog.Footer>
              <HStack gap={2}>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={guardando}
                  onClick={onCerrar}
                >
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  colorPalette="blue"
                  size="sm"
                  loading={guardando}
                >
                  Guardar
                </Button>
              </HStack>
            </Dialog.Footer>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  )
}
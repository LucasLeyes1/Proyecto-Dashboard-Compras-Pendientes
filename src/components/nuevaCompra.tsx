import { useState } from 'react'
import {
  Button,
  Dialog,
  Field,
  Input,
  NativeSelect,
  Portal,
  Stack,
  HStack
} from '@chakra-ui/react'
import {
  Compra,
  TipoCompra,
  METODOS_PAGO,
  TIPOS_PROVEEDOR
} from '../dominio/compra'
import MetodoPagoSelect from './metodoPagoSelect'

const TIPOS_COMPRA: TipoCompra[] = ['Mercadería', 'Insumos', 'Servicios']

const ESTADOS_OPCIONES = [
  'Pendiente',
  'Pedido',
  'Pagado sin Entregar',
  'Entregado sin Pagar',
  'Finalizada',
  'Cancelada'
]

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
  const [tipo, setTipo] = useState<TipoCompra>('Mercadería')
  const [metodoPago, setMetodoPago] = useState<string>(
    METODOS_PAGO[0] ?? 'Transferencia'
  )

  const [nCompra, setNCompra] = useState<string>(String(siguienteNCompra))
  const [proveedor, setProveedor] = useState<string>('')
  const [monto, setMonto] = useState<string>('')
  const [detalle, setDetalle] = useState<string>('')
  const [fechaPedido, setFechaPedido] = useState<string>('')
  const [fechaEntrega, setFechaEntrega] = useState<string>('')
  const [fechaPago, setFechaPago] = useState<string>('')
  const [estado, setEstado] = useState<string>('Pendiente')
  const [guardando, setGuardando] = useState<boolean>(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (guardando) return

    const nuevaCompra: Compra = {
      id: '',
      nCompra: nCompra.trim() === '' ? null : Number(nCompra),
      proveedor: proveedor.toUpperCase().trim(),
      tipo,
      monto: monto.trim() === '' ? 0 : Number(monto),
      formaPago: metodoPago,
      detalle: detalle.trim(),
      fechaPedido,
      fechaEntrega,
      fechaPago,
      estado
    }

    setGuardando(true)
    try {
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
    >
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content as="form" onSubmit={handleSubmit}>
            <Dialog.Header>
              <Dialog.Title>Nueva Compra</Dialog.Title>
            </Dialog.Header>

            <Dialog.Body>
              <Stack gap={3}>
                <HStack gap={3}>
                  <Field.Root required>
                    <Field.Label>Nº Compra</Field.Label>
                    <Input
                      type="number"
                      value={nCompra}
                      onChange={(e) => setNCompra(e.target.value)}
                    />
                  </Field.Root>

                  <Field.Root>
                    <Field.Label>Monto ($)</Field.Label>
                    <Input
                      type="number"
                      step="0.01"
                      placeholder="0.00"
                      value={monto}
                      onChange={(e) => setMonto(e.target.value)}
                    />
                  </Field.Root>
                </HStack>

                <Field.Root required>
                  <Field.Label>Proveedor</Field.Label>
                  <Input
                    placeholder="Nombre del proveedor"
                    value={proveedor}
                    onChange={(e) => setProveedor(e.target.value.toUpperCase())}
                  />
                </Field.Root>

                <Field.Root required>
                  <Field.Label>Método de pago</Field.Label>
                  <MetodoPagoSelect
                    metodoActual={metodoPago}
                    onCambiarMetodo={setMetodoPago}
                    size="md"
                    width="full"
                  />
                </Field.Root>

                <Field.Root required>
                  <Field.Label>Tipo</Field.Label>
                    <NativeSelect.Root>
                      <NativeSelect.Field
                        value={tipo}
                        onChange={(e) => setTipo(e.target.value as TipoCompra)}
                      >
                        {TIPOS_PROVEEDOR.map((opcion) => (
                          <option key={opcion} value={opcion}>
                            {opcion}
                          </option>
                        ))}
                      </NativeSelect.Field>
                    <NativeSelect.Indicator />
                  </NativeSelect.Root>
                </Field.Root>

                <Field.Root required>
                  <Field.Label>Detalle</Field.Label>
                  <Input
                    placeholder="Descripción de la compra"
                    value={detalle}
                    onChange={(e) => setDetalle(e.target.value)}
                  />
                </Field.Root>

                <HStack gap={3}>
                  <Field.Root>
                    <Field.Label>Fecha Pedido</Field.Label>
                    <Input
                      type="date"
                      value={fechaPedido}
                      onChange={(e) => setFechaPedido(e.target.value)}
                    />
                  </Field.Root>

                  <Field.Root>
                    <Field.Label>Fecha Entrega</Field.Label>
                    <Input
                      type="date"
                      value={fechaEntrega}
                      onChange={(e) => setFechaEntrega(e.target.value)}
                    />
                  </Field.Root>

                  <Field.Root>
                    <Field.Label>Fecha Pago</Field.Label>
                    <Input
                      type="date"
                      value={fechaPago}
                      onChange={(e) => setFechaPago(e.target.value)}
                    />
                  </Field.Root>
                </HStack>

                <Field.Root>
                  <Field.Label>Estado</Field.Label>
                  <NativeSelect.Root>
                    <NativeSelect.Field
                      value={estado}
                      onChange={(e) => setEstado(e.target.value)}
                    >
                      {ESTADOS_OPCIONES.map((opcion) => (
                        <option key={opcion} value={opcion}>
                          {opcion}
                        </option>
                      ))}
                    </NativeSelect.Field>
                    <NativeSelect.Indicator />
                  </NativeSelect.Root>
                </Field.Root>
              </Stack>
            </Dialog.Body>

            <Dialog.Footer>
              <Button variant="outline" disabled={guardando} onClick={onCerrar}>
                Cancelar
              </Button>
              <Button type="submit" colorPalette="blue" loading={guardando}>
                Guardar
              </Button>
            </Dialog.Footer>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  )
}
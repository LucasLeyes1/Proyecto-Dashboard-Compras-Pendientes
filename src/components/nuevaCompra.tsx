import { useState } from 'react'
import {
  Button,
  Dialog,
  Field,
  Input,
  NativeSelect,
  Portal,
  Stack,
  HStack,
} from '@chakra-ui/react'
import { Compra, METODOS_PAGO, MetodoPago, TipoCompra } from '../dominio/compra'
import MetodoPagoSelect from './metodoPagoSelect'

const TIPOS_COMPRA: TipoCompra[] = ['Mercadería', 'Insumos', null];

const ESTADOS_OPCIONES = [
  'Pendiente',
  'En proceso',
  'Entregado',
  'Pagado',
  'Cancelado',
];

function obtenerFechaHoy(): string {
  const hoy = new Date();
  const anio = hoy.getFullYear();
  const mes = String(hoy.getMonth() + 1).padStart(2, '0');
  const dia = String(hoy.getDate()).padStart(2, '0');
  return `${anio}-${mes}-${dia}`;
}

function textoAFechaLocal(valor: string): Date | null {
  if (!valor) return null;
  const [anio, mes, dia] = valor.split('-').map(Number);
  return new Date(anio, mes - 1, dia);
}

interface FormularioCompraProps {
  siguienteNCompra: number;
  onGuardar: (nuevaCompra: Compra) => void;
  onCerrar: () => void;
}

export default function FormularioCompra({
  siguienteNCompra,
  onGuardar,
  onCerrar,
}: FormularioCompraProps) {
  const [tipo, setTipo] = useState<TipoCompra>('Mercadería')
  const fechaHoy = obtenerFechaHoy()
  const [metodoPago, setMetodoPago] = useState<MetodoPago>(METODOS_PAGO[0])

  const [nCompra, setNCompra] = useState<string>(String(siguienteNCompra));
  const [proveedor, setProveedor] = useState<string>('');
  const [monto, setMonto] = useState<string>('');
  const [detalle, setDetalle] = useState<string>('');
  const [fechaPedido, setFechaPedido] = useState<string>('');
  const [fechaEntrega, setFechaEntrega] = useState<string>('');
  const [fechaPago, setFechaPago] = useState<string>('');
  const [estado, setEstado] = useState<string>('Pendiente');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const nuevaCompra: Compra = {
      nCompra: Number(nCompra),
      proveedor: proveedor.trim(),
      tipo,
      monto: Number(monto) || 0,
      metodoPago,
      compra: detalle.trim(),
      fechaPedido: textoAFechaLocal(fechaPedido),
      fechaEntrega: textoAFechaLocal(fechaEntrega),
      fechaPago: textoAFechaLocal(fechaPago),
      estado,
    };

    onGuardar(nuevaCompra);
  };

  return (
    <Dialog.Root
      open={true}
      onOpenChange={(e) => {
        if (!e.open) onCerrar();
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

                  <Field.Root >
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
                        {TIPOS_COMPRA.map((opcion) => (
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
                  <Field.Root >
                    <Field.Label>Fecha Pedido</Field.Label>
                    <Input
                      type="date"
                      value={fechaPedido}
                      onChange={(e) => setFechaPedido(e.target.value)}
                    />
                  </Field.Root>

                  <Field.Root >
                    <Field.Label>Fecha Entrega</Field.Label>
                    <Input
                      type="date"
                      value={fechaEntrega}
                      onChange={(e) => setFechaEntrega(e.target.value)}
                    />
                  </Field.Root>

                  <Field.Root >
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
              <Button variant="outline" onClick={onCerrar}>
                Cancelar
              </Button>
              <Button type="submit" colorPalette="blue">
                Guardar
              </Button>
            </Dialog.Footer>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
}
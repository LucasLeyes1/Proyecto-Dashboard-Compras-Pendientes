import { useState } from 'react'
import {
  Button,
  Dialog,
  Field,
  HStack,
  Input,
  NativeSelect,
  Portal,
  SimpleGrid,
  Stack,
  Text
} from '@chakra-ui/react'
import {
  CONDICIONES_COMPRA,
  TIPOS_FLETE,
  type CondicionCompra,
  type Proveedor,
  type TipoFlete,
  type TipoProveedor
} from '../dominio/proveedores'
import { TIPOS_PROVEEDOR } from '../dominio/compra'

interface FormularioProveedorProps {
  proveedorInicial?: Proveedor
  onGuardar: (nuevoProveedor: Omit<Proveedor, 'id'>) => Promise<void> | void
  onCerrar: () => void
}

export default function FormularioProveedor({
  proveedorInicial,
  onGuardar,
  onCerrar
}: FormularioProveedorProps) {
  const [nombreFantasia, setNombreFantasia] = useState<string>(
    proveedorInicial?.nombreFantasia ?? ''
  )
  const [razonSocial, setRazonSocial] = useState<string>(
    proveedorInicial?.razonSocial ?? ''
  )
  const [cuit, setCuit] = useState<string>(proveedorInicial?.cuit ?? '')
  const [descripcion, setDescripcion] = useState<string>(
    proveedorInicial?.descripcion ?? ''
  )
  const [tipo, setTipo] = useState<TipoProveedor>(
    proveedorInicial?.tipo ?? TIPOS_PROVEEDOR[0]
  )
  const [condicionHabitual, setCondicionHabitual] = useState<CondicionCompra>(
    proveedorInicial?.condicionHabitual ?? CONDICIONES_COMPRA[0]
  )
  const [diasEcheq, setDiasEcheq] = useState<string>(
    proveedorInicial?.diasEcheq !== null &&
      proveedorInicial?.diasEcheq !== undefined
      ? String(proveedorInicial.diasEcheq)
      : ''
  )
  const [flete, setFlete] = useState<TipoFlete>(
    proveedorInicial?.flete ?? TIPOS_FLETE[0]
  )
  const [calleAltura, setCalleAltura] = useState<string>(
    proveedorInicial?.direccion.calleAltura ?? ''
  )
  const [barrioZona, setBarrioZona] = useState<string>(
    proveedorInicial?.direccion.barrioZona ?? ''
  )
  const [provincia, setProvincia] = useState<string>(
    proveedorInicial?.direccion.provincia ?? ''
  )
  const [guardando, setGuardando] = useState<boolean>(false)

  const esEdicion = Boolean(proveedorInicial)
  const admiteDiasEcheq =
    condicionHabitual === 'Echeq' || condicionHabitual === 'Efectivo/Echeq'

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (guardando) return

    const datosProveedor: Omit<Proveedor, 'id'> = {
      nombreFantasia: nombreFantasia.toUpperCase().trim(),
      razonSocial: razonSocial.toUpperCase().trim(),
      cuit: cuit.trim(),
      descripcion: descripcion.trim(),
      tipo,
      condicionHabitual,
      diasEcheq:
        admiteDiasEcheq && diasEcheq.trim() !== '' ? Number(diasEcheq) : null,
      flete,
      direccion: {
        calleAltura: calleAltura.trim(),
        barrioZona: barrioZona.trim(),
        provincia: provincia.trim()
      },
      contactosIds: proveedorInicial?.contactosIds ?? []
    }

    setGuardando(true)
    try {
      await onGuardar(datosProveedor)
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
      size="lg"
    >
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content as="form" onSubmit={handleSubmit}>
            <Dialog.Header>
              <Dialog.Title>
                {esEdicion ? 'Editar Proveedor' : 'Nuevo Proveedor'}
              </Dialog.Title>
            </Dialog.Header>

            <Dialog.Body>
              <Stack gap={3}>
                <SimpleGrid columns={{ base: 1, sm: 2 }} gap={3}>
                  <Field.Root required>
                    <Field.Label>Nombre de fantasía</Field.Label>
                    <Input
                      placeholder="Nombre comercial"
                      value={nombreFantasia}
                      onChange={(e) =>
                        setNombreFantasia(e.target.value.toUpperCase())
                      }
                    />
                  </Field.Root>

                  <Field.Root required>
                    <Field.Label>Razón Social</Field.Label>
                    <Input
                      placeholder="Razón social"
                      value={razonSocial}
                      onChange={(e) =>
                        setRazonSocial(e.target.value.toUpperCase())
                      }
                    />
                  </Field.Root>
                </SimpleGrid>

                <SimpleGrid columns={{ base: 1, sm: 2 }} gap={3}>
                  <Field.Root required>
                    <Field.Label>CUIT</Field.Label>
                    <Input
                      placeholder="XX-XXXXXXXX-X"
                      value={cuit}
                      onChange={(e) => setCuit(e.target.value)}
                    />
                  </Field.Root>

                  <Field.Root required>
                    <Field.Label>Tipo</Field.Label>
                    <NativeSelect.Root>
                      <NativeSelect.Field
                        value={tipo}
                        onChange={(e) =>
                          setTipo(e.target.value as TipoProveedor)
                        }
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
                </SimpleGrid>

                <Field.Root required>
                  <Field.Label>Descripción</Field.Label>
                  <Input
                    placeholder="Rubro o productos que provee"
                    value={descripcion}
                    onChange={(e) => setDescripcion(e.target.value)}
                  />
                </Field.Root>

                <SimpleGrid columns={{ base: 1, sm: 2 }} gap={3}>
                  <HStack gap={2} alignItems="flex-end">
                    <Field.Root flex={1}>
                      <Field.Label>Condición habitual</Field.Label>
                      <NativeSelect.Root>
                        <NativeSelect.Field
                          value={condicionHabitual}
                          onChange={(e) =>
                            setCondicionHabitual(
                              e.target.value as CondicionCompra
                            )
                          }
                        >
                          {CONDICIONES_COMPRA.map((opcion) => (
                            <option key={opcion} value={opcion}>
                              {opcion}
                            </option>
                          ))}
                        </NativeSelect.Field>
                        <NativeSelect.Indicator />
                      </NativeSelect.Root>
                    </Field.Root>

                    {admiteDiasEcheq && (
                      <Field.Root w="95px">
                        <Field.Label>Días</Field.Label>
                        <Input
                          type="number"
                          min={0}
                          placeholder="30"
                          value={diasEcheq}
                          onChange={(e) => setDiasEcheq(e.target.value)}
                        />
                      </Field.Root>
                    )}
                  </HStack>

                  <Field.Root>
                    <Field.Label>Flete</Field.Label>
                    <NativeSelect.Root>
                      <NativeSelect.Field
                        value={flete}
                        onChange={(e) => setFlete(e.target.value as TipoFlete)}
                      >
                        {TIPOS_FLETE.map((opcion) => (
                          <option key={opcion} value={opcion}>
                            {opcion}
                          </option>
                        ))}
                      </NativeSelect.Field>
                      <NativeSelect.Indicator />
                    </NativeSelect.Root>
                  </Field.Root>
                </SimpleGrid>

                <Text fontSize="xs" fontWeight="semibold" color="gray.600" pt={1}>
                  Dirección
                </Text>

                <SimpleGrid columns={{ base: 1, sm: 3 }} gap={3}>
                  <Field.Root>
                    <Field.Label>Calle y altura</Field.Label>
                    <Input
                      placeholder="Av. San Martín 1234"
                      value={calleAltura}
                      onChange={(e) => setCalleAltura(e.target.value)}
                    />
                  </Field.Root>

                  <Field.Root>
                    <Field.Label>Barrio / Zona</Field.Label>
                    <Input
                      placeholder="Ej: Villa Lynch"
                      value={barrioZona}
                      onChange={(e) => setBarrioZona(e.target.value)}
                    />
                  </Field.Root>

                  <Field.Root>
                    <Field.Label>Provincia</Field.Label>
                    <Input
                      placeholder="Buenos Aires"
                      value={provincia}
                      onChange={(e) => setProvincia(e.target.value)}
                    />
                  </Field.Root>
                </SimpleGrid>
              </Stack>
            </Dialog.Body>

            <Dialog.Footer>
              <Button variant="outline" disabled={guardando} onClick={onCerrar}>
                Cancelar
              </Button>
              <Button type="submit" colorPalette="blue" loading={guardando}>
                {esEdicion ? 'Guardar cambios' : 'Guardar'}
              </Button>
            </Dialog.Footer>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  )
}
import { useState } from 'react'
import {
  Button,
  Dialog,
  Field,
  HStack,
  Input,
  Portal,
  Stack,
  Text
} from '@chakra-ui/react'
import type { ContactoProveedor, Proveedor } from '../dominio/proveedores'

interface FormularioContactoProps {
  proveedor: Proveedor
  contactoInicial?: ContactoProveedor
  onGuardar: (nuevoContacto: Omit<ContactoProveedor, 'id'>) => Promise<void> | void
  onCerrar: () => void
}

export default function FormularioContacto({
  proveedor,
  contactoInicial,
  onGuardar,
  onCerrar
}: FormularioContactoProps) {
  const [nombreApellido, setNombreApellido] = useState<string>(
    contactoInicial?.nombreApellido ?? ''
  )
  const [areaCargo, setAreaCargo] = useState<string>(
    contactoInicial?.areaCargo ?? ''
  )
  const [telefono, setTelefono] = useState<string>(
    contactoInicial?.telefono ?? ''
  )
  const [celular, setCelular] = useState<string>(
    contactoInicial?.celular ?? ''
  )
  const [email, setEmail] = useState<string>(contactoInicial?.email ?? '')
  const [guardando, setGuardando] = useState<boolean>(false)

  const esEdicion = Boolean(contactoInicial)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (guardando) return

    const datosContacto: Omit<ContactoProveedor, 'id'> = {
      proveedorId: proveedor.id,
      empresa: proveedor.nombreFantasia.toUpperCase().trim(),
      nombreApellido: nombreApellido.trim(),
      areaCargo: areaCargo.trim(),
      telefono: telefono.trim(),
      celular: celular.trim(),
      email: email.trim()
    }

    setGuardando(true)
    try {
      await onGuardar(datosContacto)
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
              <Dialog.Title>
                {esEdicion ? 'Editar Contacto' : 'Nuevo Contacto'}
              </Dialog.Title>
            </Dialog.Header>

            <Dialog.Body>
              <Stack gap={3}>
                <Text fontSize="xs" color="gray.600">
                  Empresa asociada: <strong>{proveedor.nombreFantasia}</strong>
                </Text>

                <Field.Root required>
                  <Field.Label>Nombre y apellido</Field.Label>
                  <Input
                    placeholder="Ej: Juan Pérez"
                    value={nombreApellido}
                    onChange={(e) => setNombreApellido(e.target.value)}
                  />
                </Field.Root>

                <Field.Root required>
                  <Field.Label>Área / Cargo</Field.Label>
                  <Input
                    placeholder="Ej: Ventas / Administración"
                    value={areaCargo}
                    onChange={(e) => setAreaCargo(e.target.value)}
                  />
                </Field.Root>

                <HStack gap={3}>
                  <Field.Root>
                    <Field.Label>Teléfono</Field.Label>
                    <Input
                      placeholder="011 4444-5555"
                      value={telefono}
                      onChange={(e) => setTelefono(e.target.value)}
                    />
                  </Field.Root>

                  <Field.Root>
                    <Field.Label>Celular</Field.Label>
                    <Input
                      placeholder="11 5555-6666"
                      value={celular}
                      onChange={(e) => setCelular(e.target.value)}
                    />
                  </Field.Root>
                </HStack>

                <Field.Root>
                  <Field.Label>Email</Field.Label>
                  <Input
                    type="email"
                    placeholder="contacto@empresa.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </Field.Root>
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
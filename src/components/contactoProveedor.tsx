import { useState } from 'react'
import {
  Box,
  Button,
  Flex,
  Heading,
  HStack,
  SimpleGrid,
  Stack,
  Text
} from '@chakra-ui/react'
import type { ContactoProveedor, Proveedor } from '../dominio/proveedores'
import FormularioContacto from './nuevoContacto'

interface TarjetaContactosProveedorProps {
  proveedor: Proveedor | null
  contactos: ContactoProveedor[]
  onAgregarContacto: (
    nuevoContacto: Omit<ContactoProveedor, 'id'>
  ) => Promise<ContactoProveedor>
  onEditarContacto: (contactoActualizado: ContactoProveedor) => Promise<void>
}

interface DatoContactoProps {
  etiqueta: string
  valor: string
}

function DatoContacto({ etiqueta, valor }: DatoContactoProps) {
  return (
    <Box>
      <Text fontSize="xs" fontWeight="medium" color="gray.500">
        {etiqueta}
      </Text>
      <Text fontSize="sm" fontWeight="medium" color="gray.800">
        {valor || '-'}
      </Text>
    </Box>
  )
}

export default function TarjetaContactosProveedor({
  proveedor,
  contactos,
  onAgregarContacto,
  onEditarContacto
}: TarjetaContactosProveedorProps) {
  const [contactoSeleccionadoId, setContactoSeleccionadoId] = useState<
    string | null
  >(null)
  const [mostrarFormulario, setMostrarFormulario] = useState<boolean>(false)
  const [editandoContacto, setEditandoContacto] = useState<boolean>(false)

  const contactosDelProveedor = proveedor
    ? contactos.filter((c) => c.proveedorId === proveedor.id)
    : []

  const contactoSeleccionado =
    contactosDelProveedor.find((c) => c.id === contactoSeleccionadoId) ?? null

  const handleGuardarContacto = async (
    nuevoContacto: Omit<ContactoProveedor, 'id'>
  ) => {
    try {
      const creado = await onAgregarContacto(nuevoContacto)
      setMostrarFormulario(false)
      setContactoSeleccionadoId(creado.id)
    } catch (error) {
      console.error('Error al guardar el contacto:', error)
      alert(`No se pudo guardar el contacto en Excel: ${String(error)}`)
    }
  }

  const handleGuardarEdicionContacto = async (
    datosEditados: Omit<ContactoProveedor, 'id'>
  ) => {
    if (!contactoSeleccionado) return

    try {
      await onEditarContacto({
        ...datosEditados,
        id: contactoSeleccionado.id
      })
      setEditandoContacto(false)
    } catch (error) {
      console.error('Error al actualizar el contacto:', error)
      alert(`No se pudo actualizar el contacto en Excel: ${String(error)}`)
    }
  }

  return (
    <>
      <Box
        bg="white"
        shadow="sm"
        rounded="md"
        borderWidth="1px"
        p={5}
        minH="280px"
      >
        <Flex
          justifyContent="space-between"
          alignItems="center"
          mb={4}
          pb={3}
          borderBottomWidth="1px"
          borderColor="gray.100"
          gap={3}
          flexWrap="wrap"
        >
          <Heading size="sm" color="gray.800">
            Contactos
          </Heading>

          <Button
            size="xs"
            colorPalette="blue"
            disabled={!proveedor}
            onClick={() => setMostrarFormulario(true)}
          >
            Agregar contacto
          </Button>
        </Flex>

        {!proveedor ? (
          <Flex h="180px" alignItems="center" justifyContent="center">
            <Text fontSize="sm" color="gray.500">
              Seleccioná un proveedor para ver o agregar sus contactos.
            </Text>
          </Flex>
        ) : contactoSeleccionado ? (
          <Stack gap={4}>
            <Flex
              justifyContent="space-between"
              alignItems="center"
              gap={3}
              flexWrap="wrap"
            >
              <Box>
                <Text fontSize="md" fontWeight="bold" color="gray.800">
                  {contactoSeleccionado.nombreApellido}
                </Text>
                <Text fontSize="xs" color="gray.600">
                  {contactoSeleccionado.areaCargo || 'Sin cargo especificado'}
                </Text>
              </Box>

              <HStack gap={2}>
                <Button
                  size="xs"
                  variant="outline"
                  colorPalette="blue"
                  onClick={() => setEditandoContacto(true)}
                >
                  Editar
                </Button>

                <Button
                  size="xs"
                  variant="outline"
                  colorPalette="gray"
                  onClick={() => {
                    setEditandoContacto(false)
                    setContactoSeleccionadoId(null)
                  }}
                >
                  Volver a la lista
                </Button>
              </HStack>
            </Flex>

            <SimpleGrid columns={{ base: 1, sm: 2, lg: 3 }} gap={3}>
              <DatoContacto
                etiqueta="Nombre y apellido"
                valor={contactoSeleccionado.nombreApellido}
              />
              <DatoContacto
                etiqueta="Área / Cargo"
                valor={contactoSeleccionado.areaCargo}
              />
              <DatoContacto
                etiqueta="Empresa"
                valor={contactoSeleccionado.empresa || proveedor.nombreFantasia}
              />
              <DatoContacto
                etiqueta="Teléfono"
                valor={contactoSeleccionado.telefono}
              />
              <DatoContacto
                etiqueta="Celular"
                valor={contactoSeleccionado.celular}
              />
              <DatoContacto
                etiqueta="Email"
                valor={contactoSeleccionado.email}
              />
            </SimpleGrid>
          </Stack>
        ) : contactosDelProveedor.length === 0 ? (
          <Flex h="180px" alignItems="center" justifyContent="center">
            <Text fontSize="sm" color="gray.500">
              Este proveedor todavía no tiene contactos cargados.
            </Text>
          </Flex>
        ) : (
          <Stack
            gap={0}
            divideY="1px"
            borderWidth="1px"
            rounded="md"
            overflow="hidden"
          >
            {contactosDelProveedor.map((contacto) => (
              <Flex
                key={contacto.id}
                px={4}
                py={2.5}
                justifyContent="space-between"
                alignItems="center"
                gap={3}
                cursor="pointer"
                bg="white"
                _hover={{ bg: 'blue.50' }}
                transition="background 0.15s"
                onClick={() => setContactoSeleccionadoId(contacto.id)}
              >
                <Text fontSize="sm" fontWeight="medium" color="gray.800">
                  {contacto.nombreApellido}
                </Text>
                <Text fontSize="xs" color="gray.600">
                  {contacto.areaCargo || '-'}
                </Text>
              </Flex>
            ))}
          </Stack>
        )}
      </Box>

      {mostrarFormulario && proveedor && (
        <FormularioContacto
          proveedor={proveedor}
          onGuardar={handleGuardarContacto}
          onCerrar={() => setMostrarFormulario(false)}
        />
      )}

      {editandoContacto && proveedor && contactoSeleccionado && (
        <FormularioContacto
          proveedor={proveedor}
          contactoInicial={contactoSeleccionado}
          onGuardar={handleGuardarEdicionContacto}
          onCerrar={() => setEditandoContacto(false)}
        />
      )}
    </>
  )
}
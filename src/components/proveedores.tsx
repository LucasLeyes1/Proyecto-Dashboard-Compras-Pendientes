import { useState } from 'react'
import {
  Button,
  Container,
  Flex,
  Heading,
  HStack,
  Stack
} from '@chakra-ui/react'
import { useProveedores } from '../context/ProveedoresContext'
import type { Proveedor } from '../dominio/proveedores'
import ListaProveedores from './listaProveedores'
import FormularioProveedor from './nuevoProveedor'
import TarjetaContactosProveedor from './contactoProveedor'
import TarjetaInfoProveedor from './infoProveedor'


export default function VistaProveedores() {
  const {
    proveedores,
    contactos,
    cargando,
    sincronizado,
    cargarProveedores,
    crearNuevoProveedor,
    editarProveedor,
    crearNuevoContacto,
    editarContacto
  } = useProveedores()

  const [proveedorSeleccionadoId, setProveedorSeleccionadoId] = useState<
    string | null
  >(null)
  const [mostrarFormularioProveedor, setMostrarFormularioProveedor] =
    useState<boolean>(false)

  const proveedorSeleccionado: Proveedor | null =
    proveedores.find((p) => p.id === proveedorSeleccionadoId) ?? null

  const handleSincronizar = async () => {
    try {
      await cargarProveedores()
    } catch (error) {
      console.error('Error al sincronizar proveedores:', error)
      alert(`No se pudo leer proveedores.xlsx: ${String(error)}`)
    }
  }

  const handleGuardarProveedor = async (
    nuevoProveedor: Omit<Proveedor, 'id'>
  ) => {
    try {
      const creado = await crearNuevoProveedor(nuevoProveedor)
      setMostrarFormularioProveedor(false)
      setProveedorSeleccionadoId(creado.id)
    } catch (error) {
      console.error('Error al guardar el proveedor:', error)
      alert(`No se pudo guardar el proveedor en Excel: ${String(error)}`)
    }
  }

  return (
    <Container maxW="container.xl" p={2}>
      <Heading size="lg" mb={4}>
        Proveedores
      </Heading>

      <Flex
        justifyContent="space-between"
        mb={4}
        alignItems="center"
        gap={4}
        flexWrap="wrap"
      >
        <HStack gap={4}>
          <Button
            colorPalette="blue"
            onClick={() => setMostrarFormularioProveedor(true)}
          >
            Agregar Proveedor
          </Button>
        </HStack>

        <Button
          variant={sincronizado ? 'outline' : 'solid'}
          colorPalette={sincronizado ? 'gray' : 'blue'}
          loading={cargando}
          onClick={handleSincronizar}
        >
          {sincronizado ? 'Sincronizar Excel' : 'Cargar datos de Excel'}
        </Button>
      </Flex>

      <Flex
        direction={{ base: 'column', md: 'row' }}
        alignItems="flex-start"
        gap={6}
      >
        <ListaProveedores
          proveedores={proveedores}
          proveedorSeleccionadoId={proveedorSeleccionadoId}
          onSeleccionarProveedor={(proveedor) =>
            setProveedorSeleccionadoId(proveedor.id)
          }
        />

        <Stack flex={1} w="full" gap={4}>
          <TarjetaInfoProveedor
            proveedor={proveedorSeleccionado}
            onEditarProveedor={editarProveedor}
          />

          <TarjetaContactosProveedor
            key={proveedorSeleccionado?.id ?? 'sin-proveedor'}
            proveedor={proveedorSeleccionado}
            contactos={contactos}
            onAgregarContacto={crearNuevoContacto}
            onEditarContacto={editarContacto}
          />
        </Stack>
      </Flex>

      {mostrarFormularioProveedor && (
        <FormularioProveedor
          onGuardar={handleGuardarProveedor}
          onCerrar={() => setMostrarFormularioProveedor(false)}
        />
      )}
    </Container>
  )
}
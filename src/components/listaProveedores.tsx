import { Box, Button, Flex, HStack, IconButton, Stack, Text } from '@chakra-ui/react'
import type { Proveedor } from '../dominio/proveedores'
import { abrirCarpetaProveedor } from '../services/carpetasService'
import { TIPOS_RUBRO } from '../dominio/opciones'

interface ListaProveedoresProps {
  proveedores: Proveedor[]
  proveedorSeleccionadoId: string | null
  onSeleccionarProveedor: (proveedor: Proveedor) => void
}

export default function ListaProveedores({
  proveedores,
  proveedorSeleccionadoId,
  onSeleccionarProveedor
}: ListaProveedoresProps) {
  const proveedoresOrdenados = [...proveedores].sort((a, b) =>
    (a.nombreFantasia || a.razonSocial).localeCompare(
      b.nombreFantasia || b.razonSocial,
      'es',
      { sensitivity: 'base' }
    )
  )

  const handleAbrirCarpeta = async (nombreFantasia: string) => {
    try {
      await abrirCarpetaProveedor(nombreFantasia)
    } catch (error) {
      console.error('Error al abrir la carpeta del proveedor:', error)
      alert(`No se pudo abrir la carpeta (verificá que exista): ${String(error)}`)
    }
  }

  return (
    <Box
      w={{ base: 'full', md: '360px', lg: '400px' }}
      flexShrink={0}
      bg="white"
      shadow="sm"
      rounded="md"
      borderWidth="1px"
      overflow="hidden"
    >
      <Box bg="gray.50" px={4} py={2.5} borderBottomWidth="1px">
        <Text fontSize="sm" fontWeight="semibold" color="gray.700">
          Listado ({proveedoresOrdenados.length})
        </Text>
      </Box>

      {proveedoresOrdenados.length === 0 ? (
        <Box p={5}>
          <Text fontSize="sm" color="gray.500">
            No hay proveedores cargados. Hacé clic en Sincronizar Excel o agregá uno nuevo.
          </Text>
        </Box>
      ) : (
        <Stack gap={0} divideY="1px">
          {proveedoresOrdenados.map((proveedor) => {
            const estaSeleccionado = proveedor.id === proveedorSeleccionadoId

            return (
              <Flex
                key={proveedor.id}
                px={4}
                py={2.5}
                alignItems="center"
                justifyContent="space-between"
                gap={3}
                bg={estaSeleccionado ? 'blue.50' : 'white'}
                _hover={{ bg: estaSeleccionado ? 'blue.50' : 'gray.50' }}
                transition="background 0.15s"
              >
                <Text
                  fontSize="sm"
                  fontWeight={estaSeleccionado ? 'semibold' : 'medium'}
                  color="gray.800"
                  truncate
                  title={proveedor.nombreFantasia}
                >
                  {proveedor.nombreFantasia}
                </Text>

                <HStack gap={1.5} flexShrink={0}>
                  <Button
                    size="xs"
                    colorPalette="blue"
                    onClick={() => onSeleccionarProveedor(proveedor)}
                  >
                    Ver
                  </Button>

                  <IconButton
                    size="xs"
                    variant="outline"
                    colorPalette="gray"
                    aria-label="Abrir carpeta"
                    title="Abrir carpeta"
                    onClick={() => handleAbrirCarpeta(proveedor.nombreFantasia)}
                  >
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" />
                    </svg>
                  </IconButton>
                </HStack>
              </Flex>
            )
          })}
        </Stack>
      )}
    </Box>
  )
}
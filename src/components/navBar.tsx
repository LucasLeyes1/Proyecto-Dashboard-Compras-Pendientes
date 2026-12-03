import { Box, Button, Container, Flex, HStack } from '@chakra-ui/react'
import { Link, useLocation } from 'react-router-dom'
import { useCompras } from '../context/ComprasContext'

const SECCIONES = [
  { label: 'Inicio', path: '/' },
  { label: 'Compras', path: '/compras' },
  { label: 'Pendientes', path: '/pendientes' },
  { label: 'Proveedores', path: '/proveedores' }
]

export default function Navbar() {
  const location = useLocation()
  const { cargarCompras } = useCompras()

  const handleClickSeccion = async (path: string) => {
    if (path !== '/compras' && path !== '/') return

    try {
      await cargarCompras()
    } catch (error) {
      console.error('Error al cargar las compras desde Excel:', error)
      alert(`No se pudo leer el archivo Excel: ${String(error)}`)
    }
  }

  return (
    <Box
      as="nav"
      bg="white"
      borderBottomWidth="1px"
      borderColor="gray.200"
      shadow="2xs"
      position="sticky"
      top={0}
      zIndex={10}
    >
      <Container maxW="container.xl" px={5} py={2.5}>
        <Flex alignItems="center" justifyContent="space-between">
          <HStack gap={2}>
            {SECCIONES.map((seccion) => {
              const estaActivo = location.pathname === seccion.path

              return (
                <Button
                  key={seccion.path}
                  asChild
                  size="sm"
                  variant={estaActivo ? 'subtle' : 'ghost'}
                  colorPalette={estaActivo ? 'blue' : 'gray'}
                  fontWeight={estaActivo ? 'semibold' : 'medium'}
                >
                  <Link
                    to={seccion.path}
                    onClick={() => handleClickSeccion(seccion.path)}
                  >
                    {seccion.label}
                  </Link>
                </Button>
              )
            })}
          </HStack>
        </Flex>
      </Container>
    </Box>
  )
}
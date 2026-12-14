import { Box, Button, Container, Flex, HStack, Image } from '@chakra-ui/react'
import { Link, useLocation } from 'react-router-dom'
import logo from '../assets/logo.png'
import { useCompras } from '../context/ComprasContext'
import { useProveedores } from '../context/ProveedoresContext'

const SECCIONES = [
  { label: 'Inicio', path: '/' },
  { label: 'Compras', path: '/compras' },
  { label: 'Pendientes', path: '/pendientes' },
  { label: 'Proveedores', path: '/proveedores' }
]

export default function Navbar() {
  const location = useLocation()
  const { cargarCompras } = useCompras()
  const { cargarProveedores } = useProveedores()

  const handleClickSeccion = async (path: string) => {
    try {
      if (path === '/compras' || path === '/') {
        await cargarCompras()
      } else if (path === '/proveedores') {
        await cargarProveedores()
      }
    } catch (error) {
      console.error('Error al cargar datos desde Excel:', error)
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
          <HStack gap={4}>
            <Link to="/" onClick={() => handleClickSeccion('/')}>
              <Image
                src={logo}
                alt="El Portugués"
                boxSize="36px"
                objectFit="contain"
                cursor="pointer"
              />
            </Link>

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
          </HStack>
        </Flex>
      </Container>
    </Box>
  )
}
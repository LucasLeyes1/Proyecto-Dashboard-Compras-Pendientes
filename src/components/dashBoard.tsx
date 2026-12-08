import { Container,Flex, Heading, Button } from '@chakra-ui/react'
import { SimpleGrid, Grid, Box, Text } from '@chakra-ui/react'
import { useCompras } from '../context/ComprasContext'
import TablaComprasAtrasadas from './tablaComprasAtrasadas'
import type { Compra } from '../dominio/compra'
import GraficoGastosMensuales from './graficoGastosMensuales'

const ESTADOS_FINALIZADOS = ['Finalizada', 'Cancelada'];

const formatearMoneda = (valor: number): string =>
  `$ ${valor.toLocaleString('es-AR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`

const filtrarComprasDelAnio = (compras: Compra[], anio: number): Compra[] =>
  compras.filter((c) => {
    if (!c.fechaPedido) return false
    return Number(String(c.fechaPedido).slice(0, 4)) === anio
  })

const sumarMontos = (compras: Compra[]): number =>
  compras.reduce((acc, c) => acc + Number(c.monto || 0), 0)

const contarComprasEnProgreso = (compras: Compra[]): number =>
  compras.filter(
    (c) => !ESTADOS_FINALIZADOS.includes((c.estado || '').trim().toUpperCase())
  ).length

export default function DashBoard() {
  const { compras, cargando, sincronizado, cargarCompras } = useCompras()
  const anioActual = new Date().getFullYear()
  const comprasDelAnio = filtrarComprasDelAnio(compras, anioActual)

  const cantidadComprasAnio = comprasDelAnio.length
  const totalGastado = sumarMontos(comprasDelAnio)
  const totalMercaderia = sumarMontos(
    comprasDelAnio.filter((c) => c.tipo === 'Mercadería')
  )

  const handleSincronizar = async () => {
    try {
      await cargarCompras()
    } catch (error) {
      console.error('Error al cargar las compras desde Excel:', error)
      alert(`No se pudo leer dashboard-compras.xlsx: ${String(error)}`)
    }
  }

  const totalInsumos = sumarMontos(
    comprasDelAnio.filter((c) => c.tipo === 'Insumos')
  )
  const totalServicios = comprasDelAnio
    .filter((c) => c.tipo === 'Servicios')
    .reduce((acc, c) => acc + Number(c.monto || 0), 0)

  const comprasEnProceso = contarComprasEnProgreso(compras)

  const estadisticas: DatosEstadisticasInicio = {
    cantidadComprasAnio,
    totalGastado: formatearMoneda(totalGastado),
    totalMercaderia: formatearMoneda(totalMercaderia),
    totalInsumos: formatearMoneda(totalInsumos),
    totalServicios: formatearMoneda(totalServicios),
    comprasEnProceso
  }

  return (
   <Container maxW="container.xl" py={6}>
      <Flex
        justifyContent="space-between"
        alignItems="center"
        mb={6}
        gap={4}
        flexWrap="wrap"
      >
        <Heading size="lg">Inicio</Heading>

        <Button
          size="sm"
          variant={sincronizado ? 'outline' : 'solid'}
          colorPalette="blue"
          loading={cargando}
          onClick={handleSincronizar}
        >
          {sincronizado ? 'Sincronizar Excel' : 'Cargar datos desde Excel'}
        </Button>
      </Flex>

      {!sincronizado && compras.length === 0 && (
        <Box
          bg="blue.50"
          borderWidth="1px"
          borderColor="blue.200"
          rounded="md"
          p={4}
          mb={6}
        >
          <Text fontSize="sm" color="blue.800">
            Todavía no se cargaron los datos del archivo Excel. Hacé clic en{' '}
            <strong>Cargar datos desde Excel</strong> para ver los indicadores y gráficos.
          </Text>
        </Box>
      )}
      <FilaEstadisticas datos={estadisticas} />

      <Flex wrap="wrap" gap={4} alignItems="stretch">
        <TablaComprasAtrasadas compras={compras} />
        <GraficoGastosMensuales compras={compras} />
      </Flex>
    </Container>
  )
}

export interface DatosEstadisticasInicio {
  cantidadComprasAnio: number
  totalGastado: string
  comprasEnProceso: number
  totalMercaderia: string
  totalInsumos: string
  totalServicios: string
}

interface FilaEstadisticasProps {
  datos: DatosEstadisticasInicio;
}

function TarjetaEstadistica({ titulo, valor }: TarjetaEstadisticaProps) {
  return (
    <Box
      bg="white"
      px={3.5}
      py={4}
      rounded="md"
      shadow="sm"
      borderWidth="1px"
      minW={0}
    >
      <Text fontSize="xs" color="gray.600" mb={1.5} lineHeight="short">
        {titulo}
      </Text>
      <Text
        fontSize={{ base: 'xl', lg: 'lg', xl: 'xl' }}
        fontWeight="bold"
        whiteSpace="nowrap"
      >
        {valor}
      </Text>
    </Box>
  )
}

export function FilaEstadisticas({ datos }: FilaEstadisticasProps) {
  return (
    <Grid
      templateColumns={{
        base: '1fr',
        sm: 'repeat(2, 1fr)',
        md: 'repeat(3, 1fr)',
        lg: '0.72fr repeat(4, 1.14fr) 0.72fr'
      }}
      gap={3}
      mb={6}
    >
      <TarjetaEstadistica
        titulo={`Cantidad de Compras ${new Date().getFullYear()}`}
        valor={datos.cantidadComprasAnio}
      />
      <TarjetaEstadistica
        titulo="Total gastado"
        valor={datos.totalGastado}
      />
      <TarjetaEstadistica
        titulo="Total gastado en Mercadería"
        valor={datos.totalMercaderia}
      />
      <TarjetaEstadistica
        titulo="Total gastado en Insumos"
        valor={datos.totalInsumos}
      />
      <TarjetaEstadistica
        titulo="Total gastado en Servicios"
        valor={datos.totalServicios}
      />
      <TarjetaEstadistica
        titulo="Compras en proceso"
        valor={datos.comprasEnProceso}
      />
    </Grid>
  )
}


interface TarjetaEstadisticaProps {
  titulo: string;
  valor: string | number;
}


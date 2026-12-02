import { Container,Flex, Heading } from '@chakra-ui/react'
import { SimpleGrid, Box, Text } from '@chakra-ui/react'
import { comprasMock } from '../mock/datosCompraMock'
import { Compra } from '../dominio/compra'
import TablaComprasAtrasadas from './tablaComprasAtrasadas'
import GraficoGastosMensuales from './graficoGastosMensuales'

const ESTADOS_FINALIZADOS = ['TERMINADA', 'CANCELADA'];

const formatearMoneda = (valor: number): string =>
  `$ ${valor.toLocaleString('es-AR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`

const filtrarComprasDelAnio = (compras: Compra[], anio: number): Compra[] =>
  compras.filter((c) => {
    if (!c.fechaPedido) return false
    const fecha =
      c.fechaPedido instanceof Date ? c.fechaPedido : new Date(c.fechaPedido)
    return fecha.getFullYear() === anio
  });

const sumarMontos = (compras: Compra[]): number =>
  compras.reduce((acc, c) => acc + Number(c.monto || 0), 0)

const contarComprasEnProceso = (compras: Compra[]): number =>
  compras.filter(
    (c) => !ESTADOS_FINALIZADOS.includes(c.estado.trim().toUpperCase())
  ).length

export default function DashBoard() {
  const anioActual = new Date().getFullYear();
  const comprasDelAnio = filtrarComprasDelAnio(comprasMock, anioActual);

  const cantidadComprasAnio = comprasDelAnio.length;
  const totalGastado = sumarMontos(comprasDelAnio)
  const totalMercaderia = sumarMontos(
    comprasDelAnio.filter((c) => c.tipo === 'Mercadería')
  )

  const totalInsumos = sumarMontos(
    comprasDelAnio.filter((c) => c.tipo === 'Insumos')
  )

  const comprasEnProceso = contarComprasEnProceso(comprasMock)

  const estadisticas: DatosEstadisticasInicio = {
    cantidadComprasAnio,
    totalGastado: formatearMoneda(totalGastado),
    totalMercaderia: formatearMoneda(totalMercaderia),
    totalInsumos: formatearMoneda(totalInsumos),
    comprasEnProceso
  }

  return (
    <Container maxW="container.xl" p={5}>
      <Heading size="lg" mb={4}>
        DashBoard
      </Heading>

      <FilaEstadisticas datos={estadisticas} />

      <Flex wrap="wrap" gap={4} alignItems="stretch">
        <TablaComprasAtrasadas compras={comprasMock} />
        <GraficoGastosMensuales compras={comprasMock} />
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
}

interface FilaEstadisticasProps {
  datos: DatosEstadisticasInicio;
}

export  function FilaEstadisticas({ datos }: FilaEstadisticasProps) {
  return (
    <SimpleGrid columns={{ base: 1, sm: 2, md: 3, lg: 5 }} gap={4} mb={6}>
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
        titulo="Compras en proceso"
        valor={datos.comprasEnProceso}
      />
    </SimpleGrid>
  )
}


interface TarjetaEstadisticaProps {
  titulo: string;
  valor: string | number;
}

export  function TarjetaEstadistica({
  titulo,
  valor,
}: TarjetaEstadisticaProps) {
  return (
    <Box
      bg="white"
      shadow="sm"
      rounded="md"
      borderWidth="1px"
      p={4}
    >
      <Text fontSize="sm" color="gray.600" mb={1}>
        {titulo}
      </Text>
      <Text fontSize="2xl" fontWeight="bold" color="gray.800" lineHeight="short">
        {valor}
      </Text>
    </Box>
  );
}
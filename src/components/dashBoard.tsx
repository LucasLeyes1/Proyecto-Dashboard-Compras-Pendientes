import { Container, Heading } from '@chakra-ui/react'
import { SimpleGrid, Box, Text } from '@chakra-ui/react'

export default function DashBoard() {
  const estadisticasPlaceholder: DatosEstadisticasInicio = {
    cantidadComprasAnio: 0,
    totalGastado: '$ 0,00',
    comprasEnProceso: 0,
    tareasCompletadasAnio: 0,
    tareasPendientes: 0,
  }

  return (
    <Container maxW="container.xl" p={5}>
      <Heading size="lg" mb={4}>
        DashBoard
      </Heading>

      <FilaEstadisticas datos={estadisticasPlaceholder} />
    </Container>
  )
}


export interface DatosEstadisticasInicio {
  cantidadComprasAnio: number;
  totalGastado: string;
  comprasEnProceso: number;
  tareasCompletadasAnio: number;
  tareasPendientes: number;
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
        titulo="Compras en proceso"
        valor={datos.comprasEnProceso}
      />
      <TarjetaEstadistica
        titulo="Tareas completadas este año"
        valor={datos.tareasCompletadasAnio}
      />
      <TarjetaEstadistica
        titulo="Tareas pendientes"
        valor={datos.tareasPendientes}
      />
    </SimpleGrid>
  );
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
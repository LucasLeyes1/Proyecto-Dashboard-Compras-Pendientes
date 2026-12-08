import {
  Badge,
  Box,
  Flex,
  Heading,
  SimpleGrid,
  Stack,
  Text
} from '@chakra-ui/react'
import type { Proveedor } from '../dominio/proveedores'

interface TarjetaInfoProveedorProps {
  proveedor: Proveedor | null
}

const obtenerColorTipo = (tipo: Proveedor['tipo']): string => {
  if (tipo === 'Mercadería') return 'purple'
  if (tipo === 'Insumos') return 'orange'
  return 'teal'
}

const formatearCondicionCompra = (proveedor: Proveedor): string => {
  const admiteDias =
    proveedor.condicionHabitual === 'Echeq' ||
    proveedor.condicionHabitual === 'Efectivo/Echeq'

  if (admiteDias && proveedor.diasEcheq) {
    return `${proveedor.condicionHabitual} (${proveedor.diasEcheq} días)`
  }

  return proveedor.condicionHabitual || '-'
}

interface DatoCampoProps {
  etiqueta: string
  valor: string
}

function DatoCampo({ etiqueta, valor }: DatoCampoProps) {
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

export default function TarjetaInfoProveedor({
  proveedor
}: TarjetaInfoProveedorProps) {
  if (!proveedor) {
    return (
      <Box
        bg="white"
        shadow="sm"
        rounded="md"
        borderWidth="1px"
        p={4}
      >
        <Text fontSize="sm" color="gray.500">
          Seleccioná un proveedor con el botón Ver para visualizar su información.
        </Text>
      </Box>
    )
  }

  return (
    <Box
      bg="white"
      shadow="sm"
      rounded="md"
      borderWidth="1px"
      p={4}
    >
      <Stack gap={3}>
        <Flex
          justifyContent="space-between"
          alignItems="center"
          gap={3}
          pb={2.5}
          borderBottomWidth="1px"
          borderColor="gray.100"
          flexWrap="wrap"
        >
          <Box>
            <Heading size="md" color="gray.800">
              {proveedor.nombreFantasia}
            </Heading>
            <Text fontSize="xs" color="gray.600">
              {proveedor.razonSocial || 'Sin razón social'}
            </Text>
          </Box>

          <Badge
            colorPalette={obtenerColorTipo(proveedor.tipo)}
            variant="subtle"
            size="sm"
          >
            {proveedor.tipo}
          </Badge>
        </Flex>

        <SimpleGrid columns={{ base: 1, sm: 2, lg: 3 }} gap={3}>
          <DatoCampo etiqueta="CUIT" valor={proveedor.cuit} />
          <DatoCampo
            etiqueta="Condición habitual de compra"
            valor={formatearCondicionCompra(proveedor)}
          />
          <DatoCampo etiqueta="Flete" valor={proveedor.flete} />
          <DatoCampo
            etiqueta="Calle y altura"
            valor={proveedor.direccion.calleAltura}
          />
          <DatoCampo
            etiqueta="Barrio / Zona"
            valor={proveedor.direccion.barrioZona}
          />
          <DatoCampo
            etiqueta="Provincia"
            valor={proveedor.direccion.provincia}
          />
        </SimpleGrid>

        <Box pt={2} borderTopWidth="1px" borderColor="gray.100">
          <DatoCampo etiqueta="Descripción" valor={proveedor.descripcion} />
        </Box>
      </Stack>
    </Box>
  )
}
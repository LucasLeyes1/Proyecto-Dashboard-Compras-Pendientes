import { Badge, Box, Heading, Table, Text } from '@chakra-ui/react';
import { Compra } from '../dominio/compra';

interface TablaComprasAtrasadasProps {
  compras: Compra[];
}

interface CompraAtrasada extends Compra {
  diasAntiguedad: number;
}

const ESTADOS_FINALIZADOS = ['FINALIZADA', 'CANCELADA'];

const formatearMoneda = (valor: number): string =>
  `$ ${Number(valor || 0).toLocaleString('es-AR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`

const calcularDiasAntiguedad = (fechaPedido: string): number => {
  if (!fechaPedido) return 0

  const hoy = new Date()
  hoy.setHours(0, 0, 0, 0)

  const [anio, mes, dia] = fechaPedido.slice(0, 10).split('-').map(Number)
  if (!anio || !mes || !dia) return 0

  const fecha = new Date(anio, mes - 1, dia)
  fecha.setHours(0, 0, 0, 0)

  const diferenciaMs = hoy.getTime() - fecha.getTime()
  return Math.max(0, Math.floor(diferenciaMs / (1000 * 60 * 60 * 24)))
}

const obtenerTopComprasAtrasadas = (compras: Compra[]): CompraAtrasada[] =>
  compras
    .filter(
      (c) =>
        Boolean(c.fechaPedido) &&
        !ESTADOS_FINALIZADOS.includes((c.estado || '').trim().toUpperCase())
    )
    .map((c) => ({
      ...c,
      diasAntiguedad: calcularDiasAntiguedad(c.fechaPedido)
    }))
    .sort((a, b) => b.diasAntiguedad - a.diasAntiguedad)
    .slice(0, 10)

export default function TablaComprasAtrasadas({
  compras,
}: TablaComprasAtrasadasProps) {
  const comprasAtrasadas = obtenerTopComprasAtrasadas(compras);

  return (
    <Box
      bg="white"
      shadow="sm"
      rounded="md"
      borderWidth="1px"
      p={4}
      w="fit-content"
      maxW="full"
    >
      <Heading size="md" mb={3}>
        Compras Atrasadas
      </Heading>

      <Box overflowX="auto">
        <Table.Root
          size="sm"
          variant="outline"
          css={{
            width: 'auto',
            '& th, & td': {
              paddingInline: '8px',
              paddingBlock: '6px',
            },
            '& th': {
              whiteSpace: 'nowrap',
            },
          }}
        >
          <Table.Header>
            <Table.Row>
              <Table.ColumnHeader>Nº OC</Table.ColumnHeader>
              <Table.ColumnHeader>Proveedor</Table.ColumnHeader>
              <Table.ColumnHeader textAlign="right">Monto</Table.ColumnHeader>
              <Table.ColumnHeader textAlign="right">
                Antigüedad
              </Table.ColumnHeader>
            </Table.Row>
          </Table.Header>

          <Table.Body>
            {comprasAtrasadas.length === 0 ? (
              <Table.Row>
                <Table.Cell colSpan={4}>
                  <Text fontSize="sm" color="gray.500" textAlign="center" py={2}>
                    No hay compras atrasadas
                  </Text>
                </Table.Cell>
              </Table.Row>
            ) : (
              comprasAtrasadas.map((compra, index) => (
                <Table.Row key={compra.nCompra ?? index}>
                  <Table.Cell fontWeight="semibold" whiteSpace="nowrap">
                    # {compra.nCompra ?? '-'}
                  </Table.Cell>
                  <Table.Cell
                    maxW="180px"
                    overflow="hidden"
                    textOverflow="ellipsis"
                    whiteSpace="nowrap"
                    title={compra.proveedor}
                  >
                    {compra.proveedor}
                  </Table.Cell>
                  <Table.Cell textAlign="right" whiteSpace="nowrap">
                    {formatearMoneda(compra.monto)}
                  </Table.Cell>
                  <Table.Cell textAlign="right" whiteSpace="nowrap">
                    <Badge colorPalette="red" variant="subtle">
                      {compra.diasAntiguedad}{' '}
                      {compra.diasAntiguedad === 1 ? 'día' : 'días'}
                    </Badge>
                  </Table.Cell>
                </Table.Row>
              ))
            )}
          </Table.Body>
        </Table.Root>
      </Box>
    </Box>
  );
}
import { useState } from 'react'
import { Table, Container, Box, Flex, Button, Heading } from '@chakra-ui/react'
import { Compra } from '../dominio/compra'
import CompraRow from './compraRow' // Asegúrate de importar el componente hijo
import FormularioCompra from './nuevaCompra'
import FiltroEstado from './filtroEstado'
import { crearCarpetaCompra } from '../services/carpetasService'

interface TablaComprasProps {
  datosIniciales: Compra[]
}

export default function TablaCompras({ datosIniciales }: TablaComprasProps) {
  // Inicializamos el estado directo con el mock. Cero useEffect.
  const [compras, setCompras] = useState<Compra[]>(datosIniciales)
  const [mostrarFormulario, setMostrarFormulario] = useState<boolean>(false)
  const [filtroEstado, setFiltroEstado] = useState<string>('')

  const handleEliminarCompra = (nCompra: number | null) => {
    if (nCompra === null) return;
      setCompras((prev) => prev.filter((c) => c.nCompra !== nCompra))
  }

  // Calcula el número mayor actual y le suma 1 (si está vacía, arranca en 1)
  const siguienteNCompra =
    compras.length > 0
      ? Math.max(...compras.map((c) => Number(c.nCompra))) + 1
      : 1

  const handleAgregarCompra = async (nuevaCompra: Compra) => {
    setCompras((prev) => [...prev, nuevaCompra])
    setMostrarFormulario(false)

    try {
      await crearCarpetaCompra(nuevaCompra.nCompra, nuevaCompra.proveedor)
    } catch (error) {
      console.error('Error al crear la carpeta de la orden de compra:', error)
    }
  }

  const comprasFiltradas = filtroEstado
    ? compras.filter((compra) => compra.estado === filtroEstado)
    : compras;

  const handleActualizarCompra = (compraActualizada: Compra) => {
    setCompras((prev) =>
      prev.map((c) =>
        Number(c.nCompra) === Number(compraActualizada.nCompra)
          ? compraActualizada
          : c
        )
    )
  }

  return (
    <Container maxW="container.xl" p={2}>
      <Heading size="lg" mb={4}>
        Compras
      </Heading>

      <Flex justifyContent="flex-start" mb={4} alignItems="center" gap={4} >
        
        <Button colorPalette="blue" onClick={() => setMostrarFormulario(true)}>
          Agregar Compra
        </Button>

        <FiltroEstado
          estadoSeleccionado={filtroEstado}
          onCambiarFiltro={setFiltroEstado}
        />
      </Flex>
      <Box bg="white" shadow="sm" rounded="md" overflow="hidden" borderWidth="1px">
        <Table.Root
          size="sm"
          variant="outline"
          css={{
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
              <Table.ColumnHeader >Nº OC</Table.ColumnHeader>
              <Table.ColumnHeader>Proveedor</Table.ColumnHeader>
              <Table.ColumnHeader>Tipo</Table.ColumnHeader>
              <Table.ColumnHeader>Monto</Table.ColumnHeader>
              <Table.ColumnHeader>Detalle</Table.ColumnHeader>
              <Table.ColumnHeader>Fecha Pedido</Table.ColumnHeader>
              <Table.ColumnHeader>Fecha Entrega</Table.ColumnHeader>
              <Table.ColumnHeader>Fecha Pago</Table.ColumnHeader>
              <Table.ColumnHeader>Estado</Table.ColumnHeader>
              <Table.ColumnHeader>Acciones</Table.ColumnHeader>
            </Table.Row>
          </Table.Header>
          
          <Table.Body>
            {[...comprasFiltradas].reverse().map((compra) => (
              <CompraRow
                key={compra.nCompra}
                compra={compra}
                onActualizar={handleActualizarCompra}
                onEliminar={handleEliminarCompra}
              />
            ))}
          </Table.Body>
        </Table.Root>
      </Box>

      {mostrarFormulario && (
        <FormularioCompra
          siguienteNCompra={siguienteNCompra}
          onGuardar={handleAgregarCompra}
          onCerrar={() => setMostrarFormulario(false)}
        />
      )}
    </Container>
  );
}


import { useState } from 'react'
import { Table, Container, Box, Flex, Button, HStack, Heading } from '@chakra-ui/react'
import CompraRow from './compraRow'
import FormularioCompra from './nuevaCompra'
import FiltroEstado from './filtroEstado'
import { useCompras } from '../context/ComprasContext'
import type { Compra } from '../services/excelService'

export default function TablaCompras() {
  const {
    compras,
    cargando,
    sincronizado,
    siguienteNumeroOC,
    cargarCompras,
    crearNuevaCompra,
    editarCompra,
    borrarCompra
  } = useCompras()

  const [mostrarFormulario, setMostrarFormulario] = useState<boolean>(false)
  const [filtroEstado, setFiltroEstado] = useState<string>('')

  const handleSincronizar = async () => {
    try {
      await cargarCompras()
    } catch (error) {
      console.error('Error al sincronizar el Excel:', error)
      alert(`No se pudo leer dashboard-compras.xlsx: ${String(error)}`)
    }
  }

  const handleAgregarCompra = async (nuevaCompra: Compra) => {
    const datosSinId: Omit<Compra, 'id'> = {
      nCompra: nuevaCompra.nCompra,
      proveedor: nuevaCompra.proveedor,
      tipo: nuevaCompra.tipo,
      monto: nuevaCompra.monto,
      formaPago: nuevaCompra.formaPago,
      detalle: nuevaCompra.detalle,
      fechaPedido: nuevaCompra.fechaPedido,
      fechaEntrega: nuevaCompra.fechaEntrega,
      fechaPago: nuevaCompra.fechaPago,
      estado: nuevaCompra.estado
    }

    try {
      await crearNuevaCompra(datosSinId)
      setMostrarFormulario(false)
    } catch (error) {
      console.error('Error al guardar la compra:', error)
      alert(`No se pudo guardar la compra: ${String(error)}`)
    }
  }

  const handleActualizarCompra = async (compraActualizada: Compra) => {
    const compraExistente = compras.find(
      (c) =>
        c.id === compraActualizada.id ||
        Number(c.nCompra) === Number(compraActualizada.nCompra)
    )

    const compraConId: Compra = {
      ...compraActualizada,
      id: compraActualizada.id || compraExistente?.id || ''
    }

    try {
      await editarCompra(compraConId)
    } catch (error) {
      console.error('Error al actualizar la orden:', error)
      alert(`No se pudo actualizar la orden en Excel: ${String(error)}`)
    }
  }

  const handleEliminarCompra = async (nCompra: number | null) => {
    if (nCompra === null) return

    const compraAEliminar = compras.find(
      (c) => Number(c.nCompra) === Number(nCompra)
    )
    if (!compraAEliminar) return

    const confirmar = window.confirm(
      `¿Eliminar la orden OC#${compraAEliminar.nCompra ?? '-'} - ${compraAEliminar.proveedor} del Excel?`
    )
    if (!confirmar) return

    try {
      await borrarCompra(compraAEliminar.id)
    } catch (error) {
      console.error('Error al eliminar la orden:', error)
      alert(`No se pudo eliminar la orden del Excel: ${String(error)}`)
    }
  }

  const comprasFiltradas = filtroEstado
    ? compras.filter((compra) => compra.estado === filtroEstado)
    : compras

  return (
    <Container maxW="container.xl" p={2}>
      <Heading size="lg" mb={4}>
        Compras
      </Heading>

      <Flex
        justifyContent="space-between"
        mb={4}
        alignItems="center"
        gap={4}
        flexWrap="wrap"
      >
        <HStack gap={4}>
          <Button colorPalette="blue" onClick={() => setMostrarFormulario(true)}>
            Agregar Compra
          </Button>

          <FiltroEstado
            estadoSeleccionado={filtroEstado}
            onCambiarFiltro={setFiltroEstado}
          />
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

      <Box bg="white" shadow="sm" rounded="md" overflow="hidden" borderWidth="1px">
        <Table.Root
          size="sm"
          variant="outline"
          css={{
            '& th, & td': {
              paddingInline: '8px',
              paddingBlock: '6px'
            },
            '& th': {
              whiteSpace: 'nowrap'
            }
          }}
        >
          <Table.Header>
            <Table.Row>
              <Table.ColumnHeader>Nº OC</Table.ColumnHeader>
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
                key={compra.id || compra.nCompra}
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
          siguienteNCompra={siguienteNumeroOC}
          onGuardar={handleAgregarCompra}
          onCerrar={() => setMostrarFormulario(false)}
        />
      )}
    </Container>
  )
}
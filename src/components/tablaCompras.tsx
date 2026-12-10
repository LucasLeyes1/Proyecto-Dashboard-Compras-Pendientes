import { useState } from 'react'
import {
  Box,
  Button,
  Container,
  Flex,
  Heading,
  HStack,
  Table
} from '@chakra-ui/react'
import { useCompras } from '../context/ComprasContext'
import type { Compra } from '../dominio/compra'
import CompraRow from './compraRow'
import FiltroEstado from './filtroEstado'
import FormularioCompra from './nuevaCompra'

const ESTADOS_ARCHIVABLES = ['FINALIZADA', 'CANCELADA']

const parsearFechaLocal = (fechaIso: string): Date | null => {
  if (!fechaIso) return null
  const [anio, mes, dia] = fechaIso.slice(0, 10).split('-').map(Number)
  if (!anio || !mes || !dia) return null
  const fecha = new Date(anio, mes - 1, dia)
  fecha.setHours(0, 0, 0, 0)
  return fecha
}

const esCompraVisibleEnTabla = (compra: Compra): boolean => {
  const estadoNormalizado = (compra.estado || '').trim().toUpperCase()

  if (!ESTADOS_ARCHIVABLES.includes(estadoNormalizado)) {
    return true
  }

  const fechaCompra =
    parsearFechaLocal(compra.fechaPedido) ??
    parsearFechaLocal(compra.fechaEntrega)

  if (!fechaCompra) {
    return true
  }

  const hoy = new Date()
  const fechaLimite = new Date(
    hoy.getFullYear(),
    hoy.getMonth() - 2,
    hoy.getDate()
  )
  fechaLimite.setHours(0, 0, 0, 0)

  return fechaCompra.getTime() >= fechaLimite.getTime()
}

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
      montoEfectivo: nuevaCompra.montoEfectivo,
      formaPago: nuevaCompra.formaPago,
      detalle: nuevaCompra.detalle,
      fechaPedido: nuevaCompra.fechaPedido,
      fechaEntrega: nuevaCompra.fechaEntrega,
      fechaComprobante: nuevaCompra.fechaComprobante,
      fechaComprobanteEfectivo: nuevaCompra.fechaComprobanteEfectivo,
      fechaPago: nuevaCompra.fechaPago,
      fechaPagoEfectivo: nuevaCompra.fechaPagoEfectivo,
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

  const comprasVigentes = compras.filter(esCompraVisibleEnTabla)

  const comprasFiltradas =
    !filtroEstado || filtroEstado === 'Todos los estados'
      ? comprasVigentes
      : comprasVigentes.filter(
          (c) =>
            (c.estado || '').trim().toUpperCase() ===
            filtroEstado.trim().toUpperCase()
        )

  return (
    <Container maxW="full" px={3} py={2}>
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
              paddingInline: '5px',
              paddingBlock: '5px'
            },
            '& th': {
              fontSize: 'xs',
              whiteSpace: 'nowrap'
            }
          }}
        >
          <Table.Header>
            <Table.Row>
              <Table.ColumnHeader>Nº OC</Table.ColumnHeader>
              <Table.ColumnHeader>Proveedor</Table.ColumnHeader>
              <Table.ColumnHeader>Método de pago</Table.ColumnHeader>
              <Table.ColumnHeader textAlign="right">Monto</Table.ColumnHeader>
              <Table.ColumnHeader>Detalle</Table.ColumnHeader>
              <Table.ColumnHeader>Pedido / Entrega</Table.ColumnHeader>
              <Table.ColumnHeader>Comprobantes</Table.ColumnHeader>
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
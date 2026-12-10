import { isTauri } from '@tauri-apps/api/core'
import { exists, readFile, writeFile } from '@tauri-apps/plugin-fs'
import ExcelJS from 'exceljs'
import {
  ESTADOS_COMPRA,
  METODOS_PAGO,
  TIPOS_RUBRO,
  type EstadoCompra,
  type MetodoPago,
  type TipoCompra
} from '../dominio/opciones'

export interface Compra {
  id: string
  nCompra: number | null
  proveedor: string
  tipo: TipoCompra
  monto: number
  montoEfectivo: number
  formaPago: MetodoPago
  detalle: string
  fechaPedido: string
  fechaEntrega: string
  fechaComprobante: string
  fechaComprobanteEfectivo: string
  fechaPago: string
  fechaPagoEfectivo: string
  estado: EstadoCompra
}

const RUTA_ARCHIVO_EXCEL =
  '\\\\172.31.50.17\\ElPortugues\\EMPRESAS\\COMPRAS\\dashboard-compras.xlsx'

const HOJA_COMPRAS = 'Compras'
const HOJA_PENDIENTES = 'Pendientes'

const COLUMNAS_COMPRAS: Partial<ExcelJS.Column>[] = [
  { header: 'ID', key: 'id', width: 38 },
  { header: 'N_OC', key: 'nCompra', width: 12 },
  { header: 'Proveedor', key: 'proveedor', width: 28 },
  { header: 'Tipo', key: 'tipo', width: 16 },
  { header: 'Monto', key: 'monto', width: 18 },
  { header: 'MontoEfectivo', key: 'montoEfectivo', width: 18 },
  { header: 'FormaPago', key: 'formaPago', width: 18 },
  { header: 'Detalle', key: 'detalle', width: 36 },
  { header: 'FechaPedido', key: 'fechaPedido', width: 15 },
  { header: 'FechaEntrega', key: 'fechaEntrega', width: 15 },
  { header: 'FechaComprobante', key: 'fechaComprobante', width: 16 },
  { header: 'FechaComprobanteEfectivo', key: 'fechaComprobanteEfectivo', width: 18 },
  { header: 'FechaPago', key: 'fechaPago', width: 15 },
  { header: 'FechaPagoEfectivo', key: 'fechaPagoEfectivo', width: 15 },
  { header: 'Estado', key: 'estado', width: 16 }
]

const verificarEntornoTauri = (): void => {
  if (!isTauri()) {
    throw new Error('La aplicación está abierta en el navegador y no en Tauri')
  }
}

const leerTextoCelda = (valor: ExcelJS.CellValue): string => {
  if (valor === null || valor === undefined) return ''
  if (typeof valor === 'string') return valor.trim()
  if (typeof valor === 'number' || typeof valor === 'boolean') return String(valor)
  if (valor instanceof Date) {
    const anio = valor.getUTCFullYear()
    const mes = String(valor.getUTCMonth() + 1).padStart(2, '0')
    const dia = String(valor.getUTCDate()).padStart(2, '0')
    return `${anio}-${mes}-${dia}`
  }
  if (typeof valor === 'object') {
    if ('result' in valor && valor.result !== undefined && valor.result !== null) {
      return leerTextoCelda(valor.result as ExcelJS.CellValue)
    }
    if ('text' in valor && typeof valor.text === 'string') {
      return valor.text.trim()
    }
    if ('richText' in valor && Array.isArray(valor.richText)) {
      return valor.richText.map((parte) => parte.text).join('').trim()
    }
  }
  return ''
}

const leerNumeroCelda = (valor: ExcelJS.CellValue): number | null => {
  if (valor === null || valor === undefined || valor === '') return null
  if (typeof valor === 'number') return Number.isFinite(valor) ? valor : null
  if (typeof valor === 'string') {
    const limpio = valor.replace(/[^0-9.-]/g, '')
    if (!limpio) return null
    const numero = Number(limpio)
    return Number.isFinite(numero) ? numero : null
  }
  if (typeof valor === 'object' && 'result' in valor) {
    return leerNumeroCelda(valor.result as ExcelJS.CellValue)
  }
  return null
}

const normalizarTipoCompra = (valor: string): TipoCompra => {
  const limpio = valor.trim().toLowerCase()
  const encontrado = TIPOS_RUBRO.find(
    (opcion) => opcion.toLowerCase() === limpio
  )
  if (encontrado) return encontrado
  if (limpio === 'insumo') return 'Insumos'
  if (limpio === 'servicio') return 'Servicios'
  return TIPOS_RUBRO[0]
}

const normalizarFormaPago = (valor: string): MetodoPago => {
  const encontrada = METODOS_PAGO.find(
    (opcion) => opcion.toLowerCase() === valor.trim().toLowerCase()
  )
  return encontrada ?? METODOS_PAGO[0]
}

const normalizarEstadoCompra = (valor: string): EstadoCompra => {
  const encontrado = ESTADOS_COMPRA.find(
    (opcion) => opcion.toLowerCase() === valor.trim().toLowerCase()
  )
  return encontrado ?? ESTADOS_COMPRA[0]
}

const normalizarFechaTexto = (valor: unknown): string => {
  if (!valor) return ''
  if (typeof valor === 'string') return valor.trim()
  if (valor instanceof Date && !Number.isNaN(valor.getTime())) {
    const anio = valor.getFullYear()
    const mes = String(valor.getMonth() + 1).padStart(2, '0')
    const dia = String(valor.getDate()).padStart(2, '0')
    return `${anio}-${mes}-${dia}`
  }
  return ''
}

const configurarHoja = (
  hoja: ExcelJS.Worksheet,
  columnas: Partial<ExcelJS.Column>[]
): void => {
  hoja.columns = columnas
  const filaEncabezado = hoja.getRow(1)
  filaEncabezado.font = { bold: true }
  filaEncabezado.commit()
}

const crearLibroInicial = (): ExcelJS.Workbook => {
  const workbook = new ExcelJS.Workbook()

  const hojaCompras = workbook.addWorksheet(HOJA_COMPRAS)
  configurarHoja(hojaCompras, COLUMNAS_COMPRAS)
  hojaCompras.getColumn('monto').numFmt = '$ #,##0.00'
  hojaCompras.getColumn('montoEfectivo').numFmt = '$ #,##0.00'

  const hojaPendientes = workbook.addWorksheet(HOJA_PENDIENTES)
  configurarHoja(hojaPendientes, [
    { header: 'ID', key: 'id', width: 38 },
    { header: 'Fecha', key: 'fecha', width: 15 },
    { header: 'Detalle', key: 'detalle', width: 40 },
    { header: 'Estado', key: 'estado', width: 16 }
  ])
  return workbook
}

const guardarWorkbook = async (workbook: ExcelJS.Workbook): Promise<void> => {
  try {
    const buffer = await workbook.xlsx.writeBuffer()
    await writeFile(RUTA_ARCHIVO_EXCEL, new Uint8Array(buffer))
  } catch (error) {
    const detalle = String(error)
    const estaBloqueado =
      detalle.includes('EBUSY') ||
      detalle.includes('EACCES') ||
      detalle.toLowerCase().includes('being used by another process') ||
      detalle.toLowerCase().includes('otro proceso')

    if (estaBloqueado) {
      throw new Error(
        'El archivo dashboard-compras.xlsx está abierto en Excel. Cerralo e intentá guardar de nuevo.'
      )
    }
    throw error
  }
}

const abrirOCrearWorkbook = async (): Promise<ExcelJS.Workbook> => {
  verificarEntornoTauri()
  const archivoExiste = await exists(RUTA_ARCHIVO_EXCEL)

  if (!archivoExiste) {
    const nuevoWorkbook = crearLibroInicial()
    await guardarWorkbook(nuevoWorkbook)
    return nuevoWorkbook
  }

  const bytes = await readFile(RUTA_ARCHIVO_EXCEL)
  const arrayBuffer = bytes.buffer.slice(
    bytes.byteOffset,
    bytes.byteOffset + bytes.byteLength
  ) as ArrayBuffer

  const workbook = new ExcelJS.Workbook()
  await workbook.xlsx.load(arrayBuffer)
  return workbook
}

const escribirFilaCompra = (fila: ExcelJS.Row, compra: Compra): void => {
  const fechaPedido = normalizarFechaTexto(compra.fechaPedido)
  const fechaEntrega = normalizarFechaTexto(compra.fechaEntrega)
  const fechaComprobante = normalizarFechaTexto(compra.fechaComprobante)
  const fechaComprobanteEfectivo = normalizarFechaTexto(compra.fechaComprobanteEfectivo)
  const fechaPago = normalizarFechaTexto(compra.fechaPago)
  const fechaPagoEfectivo = normalizarFechaTexto(compra.fechaPagoEfectivo)

  fila.getCell(1).value = compra.id
  fila.getCell(2).value = compra.nCompra
  fila.getCell(3).value = compra.proveedor.toUpperCase().trim()
  fila.getCell(4).value = compra.tipo
  fila.getCell(5).value = compra.monto
  fila.getCell(5).numFmt = '$ #,##0.00'
  fila.getCell(6).value = compra.montoEfectivo
  fila.getCell(6).numFmt = '$ #,##0.00'
  fila.getCell(7).value = compra.formaPago
  fila.getCell(8).value = compra.detalle
  fila.getCell(9).value = fechaPedido || null
  fila.getCell(10).value = fechaEntrega || null
  fila.getCell(11).value = fechaComprobante || null
  fila.getCell(12).value = fechaComprobanteEfectivo || null
  fila.getCell(13).value = fechaPago || null
  fila.getCell(14).value = fechaPagoEfectivo || null
  fila.getCell(15).value = compra.estado
  fila.commit()
}

const leerFilaCompra = (fila: ExcelJS.Row): Compra | null => {
  const id = leerTextoCelda(fila.getCell(1).value)
  const proveedor = leerTextoCelda(fila.getCell(3).value)
  if (!id && !proveedor) return null

  return {
    id: id || crypto.randomUUID(),
    nCompra: leerNumeroCelda(fila.getCell(2).value),
    proveedor,
    tipo: normalizarTipoCompra(leerTextoCelda(fila.getCell(4).value)),
    monto: leerNumeroCelda(fila.getCell(5).value) ?? 0,
    montoEfectivo: leerNumeroCelda(fila.getCell(6).value) ?? 0,
    formaPago: normalizarFormaPago(leerTextoCelda(fila.getCell(7).value)),
    detalle: leerTextoCelda(fila.getCell(8).value),
    fechaPedido: leerTextoCelda(fila.getCell(9).value),
    fechaEntrega: leerTextoCelda(fila.getCell(10).value),
    fechaComprobante: leerTextoCelda(fila.getCell(11).value),
    fechaComprobanteEfectivo: leerTextoCelda(fila.getCell(12).value),
    fechaPago: leerTextoCelda(fila.getCell(13).value),
    fechaPagoEfectivo: leerTextoCelda(fila.getCell(14).value),
    estado: normalizarEstadoCompra(leerTextoCelda(fila.getCell(15).value))
  }
}

export const obtenerCompras = async (): Promise<Compra[]> => {
  const workbook = await abrirOCrearWorkbook()
  const hoja = workbook.getWorksheet(HOJA_COMPRAS)
  if (!hoja) {
    throw new Error(`No se encontró la hoja "${HOJA_COMPRAS}" en el archivo Excel`)
  }

  const compras: Compra[] = []
  hoja.eachRow((fila, numeroFila) => {
    if (numeroFila === 1) return
    const compra = leerFilaCompra(fila)
    if (compra) {
      compras.push(compra)
    }
  })

  return compras
}

export const agregarCompra = async (
  datosCompra: Omit<Compra, 'id'>
): Promise<Compra> => {
  const workbook = await abrirOCrearWorkbook()
  const hoja = workbook.getWorksheet(HOJA_COMPRAS)
  if (!hoja) {
    throw new Error(`No se encontró la hoja "${HOJA_COMPRAS}" en el archivo Excel`)
  }

  const nuevaCompra: Compra = {
    ...datosCompra,
    id: crypto.randomUUID(),
    proveedor: datosCompra.proveedor.toUpperCase().trim()
  }

  let ultimaFilaConDatos = 1
  hoja.eachRow((fila, numeroFila) => {
    if (numeroFila === 1) return
    const tieneDatos =
      leerTextoCelda(fila.getCell(1).value) !== '' ||
      leerTextoCelda(fila.getCell(3).value) !== ''
    if (tieneDatos) {
      ultimaFilaConDatos = numeroFila
    }
  })

  const nuevaFila = hoja.getRow(ultimaFilaConDatos + 1)
  escribirFilaCompra(nuevaFila, nuevaCompra)
  await guardarWorkbook(workbook)

  return nuevaCompra
}

export const actualizarCompra = async (
  compraActualizada: Compra
): Promise<void> => {
  const workbook = await abrirOCrearWorkbook()
  const hoja = workbook.getWorksheet(HOJA_COMPRAS)
  if (!hoja) {
    throw new Error(`No se encontró la hoja "${HOJA_COMPRAS}" en el archivo Excel`)
  }

  let filaEncontrada: ExcelJS.Row | null = null
  hoja.eachRow((fila, numeroFila) => {
    if (numeroFila === 1 || filaEncontrada) return
    const idFila = leerTextoCelda(fila.getCell(1).value)
    if (idFila === compraActualizada.id) {
      filaEncontrada = fila
    }
  })

  if (!filaEncontrada) {
    throw new Error(`No se encontró la compra con ID ${compraActualizada.id} en el Excel`)
  }

  escribirFilaCompra(filaEncontrada, compraActualizada)
  await guardarWorkbook(workbook)
}

export const eliminarCompra = async (id: string): Promise<void> => {
  const workbook = await abrirOCrearWorkbook()
  const hoja = workbook.getWorksheet(HOJA_COMPRAS)
  if (!hoja) {
    throw new Error(`No se encontró la hoja "${HOJA_COMPRAS}" en el archivo Excel`)
  }

  let indiceFilaEliminar: number | null = null
  hoja.eachRow((fila, numeroFila) => {
    if (numeroFila === 1 || indiceFilaEliminar !== null) return
    const idFila = leerTextoCelda(fila.getCell(1).value)
    if (idFila === id) {
      indiceFilaEliminar = numeroFila
    }
  })

  if (indiceFilaEliminar === null) {
    throw new Error(`No se encontró la compra con ID ${id} para eliminar`)
  }

  hoja.spliceRows(indiceFilaEliminar, 1)
  await guardarWorkbook(workbook)
}

export const obtenerSiguienteNumeroOC = (compras: Compra[]): number => {
  const maxActual = compras.reduce((maximo, compra) => {
    if (compra.nCompra !== null && compra.nCompra > maximo) {
      return compra.nCompra
    }
    return maximo
  }, 0)

  return maxActual + 1
}

export const inicializarArchivoExcel = async (): Promise<void> => {
  await abrirOCrearWorkbook()
}
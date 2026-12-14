import { isTauri } from '@tauri-apps/api/core'
import { join, tempDir } from '@tauri-apps/api/path'
import { writeFile } from '@tauri-apps/plugin-fs'
import { openPath } from '@tauri-apps/plugin-opener'
import ExcelJS from 'exceljs'
import type { Compra } from '../dominio/compra'

export type TipoExportacionPago = 'echeq' | 'transferencia' | 'efectivo'

interface ConfiguracionExportacion {
  titulo: string
  prefijoArchivo: string
  metodosPermitidos: readonly string[]
  usaCanalEfectivo: boolean
}

const CONFIGURACIONES: Record<TipoExportacionPago, ConfiguracionExportacion> = {
  echeq: {
    titulo: 'ECHEQ',
    prefijoArchivo: 'ECHEQ',
    metodosPermitidos: ['echeq', 'efectivo/echeq'],
    usaCanalEfectivo: false
  },
  transferencia: {
    titulo: 'TRANSFERENCIA',
    prefijoArchivo: 'TRANSFERENCIA',
    metodosPermitidos: ['transferencia', 'efectivo/transferencia'],
    usaCanalEfectivo: false
  },
  efectivo: {
    titulo: 'EFECTIVO',
    prefijoArchivo: 'EFECTIVO',
    metodosPermitidos: ['efectivo', 'efectivo/transferencia', 'efectivo/echeq'],
    usaCanalEfectivo: true
  }
}

const parsearFechaIso = (
  fechaIso: string
): { anio: number; mes: number; dia: number } | null => {
  if (!fechaIso) return null
  const [anio, mes, dia] = fechaIso.slice(0, 10).split('-').map(Number)
  if (!anio || !mes || !dia) return null
  return { anio, mes, dia }
}

const crearFechaExcel = (anio: number, mes: number, dia: number): Date =>
  new Date(Date.UTC(anio, mes - 1, dia))

const BORDE_FINO: Partial<ExcelJS.Border> = {
  style: 'thin',
  color: { argb: 'FF000000' }
}

const BORDE_MEDIO: Partial<ExcelJS.Border> = {
  style: 'medium',
  color: { argb: 'FF000000' }
}

const RELLENO_ENCABEZADO: ExcelJS.Fill = {
  type: 'pattern',
  pattern: 'solid',
  fgColor: { argb: 'FFFDE9D9' }
}

export const exportarPagosAExcel = async (
  compras: Compra[],
  tipo: TipoExportacionPago
): Promise<number> => {
  const config = CONFIGURACIONES[tipo]

  const filasFiltradas = compras
    .filter((compra) => {
      const estado = (compra.estado || '').trim().toUpperCase()
      if (estado === 'CANCELADA' || estado === 'FINALIZADA') return false

      const metodo = (compra.formaPago || '').trim().toLowerCase()
      return config.metodosPermitidos.includes(metodo)
    })
    .map((compra) => {
      const monto = config.usaCanalEfectivo
        ? Number(compra.montoEfectivo || 0)
        : Number(compra.monto || 0)
      const fechaCompRaw = config.usaCanalEfectivo
        ? compra.fechaComprobanteEfectivo
        : compra.fechaComprobante

      return {
        proveedor: (compra.proveedor || '').trim().toUpperCase(),
        fechaComprobanteRaw: fechaCompRaw,
        monto,
        detalle: (compra.detalle || '').trim().toUpperCase()
      }
    })

  const workbook = new ExcelJS.Workbook()
  const hoja = workbook.addWorksheet(config.titulo, {
    pageSetup: {
      paperSize: 9,
      orientation: 'landscape',
      fitToPage: true,
      fitToWidth: 1,
      fitToHeight: 0
    }
  })

  hoja.columns = [
    { key: 'proveedor', width: 24 },
    { key: 'fechaComprobante', width: 20 },
    { key: 'total', width: 20 },
    { key: 'detalle', width: 42 },
    { key: 'vencimiento', width: 16 },
    { key: 'autorizado', width: 18 }
  ]

  // Fila 2: Fecha de generación del reporte (ej. 14-dic)
  const hoy = new Date()
  hoja.mergeCells('B2:C2')
  const celdaFechaHoy = hoja.getCell('B2')
  celdaFechaHoy.value = crearFechaExcel(
    hoy.getFullYear(),
    hoy.getMonth() + 1,
    hoy.getDate()
  )
  celdaFechaHoy.numFmt = 'd-mmm'
  celdaFechaHoy.font = { name: 'Arial', size: 14, bold: true }
  celdaFechaHoy.alignment = { horizontal: 'center', vertical: 'middle' }
  celdaFechaHoy.border = {
    top: BORDE_MEDIO,
    bottom: BORDE_MEDIO,
    left: BORDE_MEDIO,
    right: BORDE_MEDIO
  }
  hoja.getRow(2).height = 24

  // Fila 3: Título del listado (ECHEQ / TRANSFERENCIA / EFECTIVO)
  hoja.mergeCells('A3:D3')
  const celdaTitulo = hoja.getCell('A3')
  celdaTitulo.value = config.titulo
  celdaTitulo.font = { name: 'Arial', size: 14, bold: true }
  celdaTitulo.alignment = { horizontal: 'center', vertical: 'middle' }
  hoja.getRow(3).height = 24

  for (let col = 1; col <= 4; col++) {
    const celda = hoja.getRow(3).getCell(col)
    celda.fill = RELLENO_ENCABEZADO
    celda.border = {
      top: BORDE_MEDIO,
      bottom: BORDE_MEDIO,
      left: col === 1 ? BORDE_MEDIO : undefined,
      right: col === 4 ? BORDE_MEDIO : undefined
    }
  }

  // Fila 4: Encabezados de columnas
  const encabezados = [
    'PROVEEDOR',
    'FECHA FAC',
    'TOTAL',
    'DETALLE',
    'VENCIMIENTO',
    'AUTORIZADO'
  ]
  const filaEncabezados = hoja.getRow(4)
  filaEncabezados.height = 22

  encabezados.forEach((texto, idx) => {
    const col = idx + 1
    const celda = filaEncabezados.getCell(col)
    celda.value = texto
    celda.font = { name: 'Arial', size: 10, bold: false }
    celda.fill = RELLENO_ENCABEZADO
    celda.alignment = {
      horizontal: col === 6 ? 'left' : 'center',
      vertical: 'middle'
    }
    celda.border = {
      top: BORDE_MEDIO,
      bottom: BORDE_MEDIO,
      left: col === 1 ? BORDE_MEDIO : BORDE_FINO,
      right: col === 6 ? BORDE_MEDIO : BORDE_FINO
    }
  })

  // Filas de datos (a partir de fila 5)
  const filaInicioDatos = 5

  filasFiltradas.forEach((item, index) => {
    const numeroFila = filaInicioDatos + index
    const fila = hoja.getRow(numeroFila)
    fila.height = 20

    const fechaPartes = parsearFechaIso(item.fechaComprobanteRaw)
    const fechaCompExcel = fechaPartes
      ? crearFechaExcel(fechaPartes.anio, fechaPartes.mes, fechaPartes.dia)
      : null
    const fechaVencExcel = fechaPartes
      ? crearFechaExcel(fechaPartes.anio, fechaPartes.mes, fechaPartes.dia + 30)
      : null

    const celdaProveedor = fila.getCell(1)
    celdaProveedor.value = item.proveedor
    celdaProveedor.font = { name: 'Arial', size: 10 }
    celdaProveedor.alignment = { horizontal: 'left', vertical: 'middle' }

    const celdaFechaComp = fila.getCell(2)
    celdaFechaComp.value = fechaCompExcel
    if (fechaCompExcel) celdaFechaComp.numFmt = 'dd/mm/yyyy'
    celdaFechaComp.font = { name: 'Arial', size: 10 }
    celdaFechaComp.alignment = { horizontal: 'right', vertical: 'middle' }

    const celdaTotal = fila.getCell(3)
    celdaTotal.value = item.monto
    celdaTotal.numFmt = '$ #,##0.00'
    celdaTotal.font = { name: 'Arial', size: 11, bold: true }
    celdaTotal.alignment = { horizontal: 'right', vertical: 'middle' }

    const celdaDetalle = fila.getCell(4)
    celdaDetalle.value = item.detalle
    celdaDetalle.font = { name: 'Arial', size: 10 }
    celdaDetalle.alignment = { horizontal: 'left', vertical: 'middle' }

    const celdaVencimiento = fila.getCell(5)
    celdaVencimiento.value = fechaVencExcel
    if (fechaVencExcel) celdaVencimiento.numFmt = 'dd/mm/yyyy'
    celdaVencimiento.font = { name: 'Arial', size: 10 }
    celdaVencimiento.alignment = { horizontal: 'right', vertical: 'middle' }

    const celdaAutorizado = fila.getCell(6)
    celdaAutorizado.value = ''

    for (let col = 1; col <= 6; col++) {
      fila.getCell(col).border = {
        top: BORDE_FINO,
        bottom: BORDE_FINO,
        left: col === 1 ? BORDE_MEDIO : BORDE_FINO,
        right: col === 6 ? BORDE_MEDIO : BORDE_FINO
      }
    }

    fila.commit()
  })

  // Fila final: TOTAL A PAGAR
  const filaTotalNumero = filaInicioDatos + filasFiltradas.length
  const filaTotal = hoja.getRow(filaTotalNumero)
  filaTotal.height = 24

  hoja.mergeCells(`A${filaTotalNumero}:B${filaTotalNumero}`)
  const celdaEtiquetaTotal = hoja.getCell(`A${filaTotalNumero}`)
  celdaEtiquetaTotal.value = 'TOTAL A PAGAR'
  celdaEtiquetaTotal.font = { name: 'Arial', size: 11, bold: true }
  celdaEtiquetaTotal.alignment = { horizontal: 'left', vertical: 'middle' }
  celdaEtiquetaTotal.border = {
    top: BORDE_MEDIO,
    bottom: BORDE_MEDIO,
    left: BORDE_MEDIO,
    right: BORDE_MEDIO
  }

  hoja.getCell(`A${filaTotalNumero}`).border = {
    top: BORDE_MEDIO,
    bottom: BORDE_MEDIO,
    left: BORDE_MEDIO
  }
  hoja.getCell(`B${filaTotalNumero}`).border = {
    top: BORDE_MEDIO,
    bottom: BORDE_MEDIO,
    right: BORDE_MEDIO
  }

  const celdaSumaTotal = filaTotal.getCell(3)
  if (filasFiltradas.length > 0) {
    celdaSumaTotal.value = {
      formula: `SUM(C${filaInicioDatos}:C${filaTotalNumero - 1})`
    }
  } else {
    celdaSumaTotal.value = 0
  }
  celdaSumaTotal.numFmt = '$ #,##0.00'
  celdaSumaTotal.font = { name: 'Arial', size: 12, bold: true }
  celdaSumaTotal.alignment = { horizontal: 'right', vertical: 'middle' }
  celdaSumaTotal.border = {
    top: BORDE_MEDIO,
    bottom: BORDE_MEDIO,
    left: BORDE_MEDIO,
    right: BORDE_MEDIO
  }

  filaTotal.commit()

  // Generar en carpeta temporal y abrir directo en Excel
  if (!isTauri()) {
    throw new Error(
      'La exportación directa a Excel solo funciona desde la aplicación de escritorio.'
    )
  }

  const marcaTiempo = `${hoy.getFullYear()}${String(hoy.getMonth() + 1).padStart(2, '0')}${String(hoy.getDate()).padStart(2, '0')}_${String(hoy.getHours()).padStart(2, '0')}${String(hoy.getMinutes()).padStart(2, '0')}${String(hoy.getSeconds()).padStart(2, '0')}`
  const nombreArchivo = `${config.prefijoArchivo}_${marcaTiempo}.xlsx`

  const carpetaTemporal = await tempDir()
  const rutaTemporal = await join(carpetaTemporal, nombreArchivo)

  const buffer = await workbook.xlsx.writeBuffer()
  await writeFile(rutaTemporal, new Uint8Array(buffer))
  await openPath(rutaTemporal)

  return filasFiltradas.length
}
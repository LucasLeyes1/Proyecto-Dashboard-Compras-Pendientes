import { isTauri } from '@tauri-apps/api/core'
import { exists, readFile, writeFile } from '@tauri-apps/plugin-fs'
import ExcelJS from 'exceljs'
import {
  TIPOS_FLETE,
  type CondicionCompra,
  type TipoFlete,
  type TipoProveedor
} from '../dominio/opciones'
import type { ContactoProveedor, Proveedor } from '../dominio/proveedores'
import { crearCarpetaProveedor } from './carpetasService'

const RUTA_EXCEL_PROVEEDORES =
  '\\\\172.31.50.17\\ElPortugues\\EMPRESAS\\COMERCIAL\\PROVEDORES\\proveedores.xlsx'

const HOJA_PROVEEDORES = 'Proveedores'
const HOJA_CONTACTOS = 'Contactos'

const COLUMNAS_PROVEEDORES: Partial<ExcelJS.Column>[] = [
  { header: 'ID', key: 'id', width: 38 },
  { header: 'NombreFantasia', key: 'nombreFantasia', width: 28 },
  { header: 'RazonSocial', key: 'razonSocial', width: 30 },
  { header: 'CUIT', key: 'cuit', width: 16 },
  { header: 'Descripcion', key: 'descripcion', width: 34 },
  { header: 'Tipo', key: 'tipo', width: 15 },
  { header: 'CondicionHabitual', key: 'condicionHabitual', width: 24 },
  { header: 'DiasEcheq', key: 'diasEcheq', width: 12 },
  { header: 'Flete', key: 'flete', width: 15 },
  { header: 'CalleAltura', key: 'calleAltura', width: 28 },
  { header: 'BarrioZona', key: 'barrioZona', width: 22 },
  { header: 'Provincia', key: 'provincia', width: 20 },
  { header: 'ContactosIDs', key: 'contactosIds', width: 42 }
]

const COLUMNAS_CONTACTOS: Partial<ExcelJS.Column>[] = [
  { header: 'ID', key: 'id', width: 38 },
  { header: 'ProveedorID', key: 'proveedorId', width: 38 },
  { header: 'Empresa', key: 'empresa', width: 28 },
  { header: 'NombreApellido', key: 'nombreApellido', width: 26 },
  { header: 'AreaCargo', key: 'areaCargo', width: 24 },
  { header: 'Telefono', key: 'telefono', width: 18 },
  { header: 'Celular', key: 'celular', width: 18 },
  { header: 'Email', key: 'email', width: 28 }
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

const parsearContactosIds = (texto: string): string[] => {
  if (!texto) return []
  if (texto.startsWith('[')) {
    try {
      const parsed = JSON.parse(texto)
      return Array.isArray(parsed) ? parsed.map(String).filter(Boolean) : []
    } catch {
      return []
    }
  }
  return texto
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
}

const serializarContactosIds = (ids: string[]): string =>
  Array.from(new Set(ids.filter(Boolean))).join(', ')

const normalizarTipoProveedor = (valor: string): TipoProveedor => {
  if (valor === 'Insumos' || valor === 'Servicios') return valor
  if (valor === 'Servicio') return 'Servicios'
  return 'Mercadería'
}

const normalizarCondicionCompra = (valor: string): CondicionCompra => {
  if (
    valor === 'Echeq' ||
    valor === 'Transferencia' ||
    valor === 'Efectivo' ||
    valor === 'Efectivo/Transferencia' ||
    valor === 'Efectivo/Echeq'
  ) {
    return valor
  }
  return 'Transferencia'
}

const normalizarTipoFlete = (valor: string): TipoFlete => {
  const limpio = valor.trim().toLowerCase()
  const encontrado = TIPOS_FLETE.find(
    (opcion) => opcion.toLowerCase() === limpio
  )
  if (encontrado) return encontrado
  if (limpio === 'terciarizado') return 'Tercero'
  return TIPOS_FLETE[0]
}

const admiteDiasEcheq = (condicion: CondicionCompra): boolean =>
  condicion === 'Echeq' || condicion === 'Efectivo/Echeq'

const configurarHoja = (
  hoja: ExcelJS.Worksheet,
  columnas: Partial<ExcelJS.Column>[]
): void => {
  hoja.columns = columnas
  const filaEncabezado = hoja.getRow(1)
  filaEncabezado.font = { bold: true }
  filaEncabezado.commit()
}

const crearLibroProveedoresInicial = (): ExcelJS.Workbook => {
  const workbook = new ExcelJS.Workbook()

  const hojaProveedores = workbook.addWorksheet(HOJA_PROVEEDORES)
  configurarHoja(hojaProveedores, COLUMNAS_PROVEEDORES)

  const hojaContactos = workbook.addWorksheet(HOJA_CONTACTOS)
  configurarHoja(hojaContactos, COLUMNAS_CONTACTOS)

  return workbook
}

const guardarWorkbook = async (workbook: ExcelJS.Workbook): Promise<void> => {
  try {
    const buffer = await workbook.xlsx.writeBuffer()
    await writeFile(RUTA_EXCEL_PROVEEDORES, new Uint8Array(buffer))
  } catch (error) {
    const detalle = String(error)
    const estaBloqueado =
      detalle.includes('EBUSY') ||
      detalle.includes('EACCES') ||
      detalle.toLowerCase().includes('being used by another process') ||
      detalle.toLowerCase().includes('otro proceso')

    if (estaBloqueado) {
      throw new Error(
        'El archivo proveedores.xlsx está abierto en Excel. Cerralo e intentá guardar de nuevo.'
      )
    }
    throw error
  }
}

const abrirOCrearWorkbook = async (): Promise<ExcelJS.Workbook> => {
  verificarEntornoTauri()
  const archivoExiste = await exists(RUTA_EXCEL_PROVEEDORES)

  if (!archivoExiste) {
    const nuevoWorkbook = crearLibroProveedoresInicial()
    await guardarWorkbook(nuevoWorkbook)
    return nuevoWorkbook
  }

  const bytes = await readFile(RUTA_EXCEL_PROVEEDORES)
  const arrayBuffer = bytes.buffer.slice(
    bytes.byteOffset,
    bytes.byteOffset + bytes.byteLength
  ) as ArrayBuffer

  const workbook = new ExcelJS.Workbook()
  await workbook.xlsx.load(arrayBuffer)
  return workbook
}

const obtenerUltimaFilaConDatos = (hoja: ExcelJS.Worksheet): number => {
  let ultimaFila = 1
  hoja.eachRow((fila, numeroFila) => {
    if (numeroFila === 1) return
    const tieneDatos =
      leerTextoCelda(fila.getCell(1).value) !== '' ||
      leerTextoCelda(fila.getCell(2).value) !== ''
    if (tieneDatos) {
      ultimaFila = numeroFila
    }
  })
  return ultimaFila
}

const escribirFilaProveedor = (
  fila: ExcelJS.Row,
  proveedor: Proveedor
): void => {
  const dias = admiteDiasEcheq(proveedor.condicionHabitual)
    ? proveedor.diasEcheq
    : null

  fila.getCell(1).value = proveedor.id
  fila.getCell(2).value = proveedor.nombreFantasia.toUpperCase().trim()
  fila.getCell(3).value = proveedor.razonSocial.toUpperCase().trim()
  fila.getCell(4).value = proveedor.cuit.trim()
  fila.getCell(5).value = proveedor.descripcion.trim()
  fila.getCell(6).value = proveedor.tipo
  fila.getCell(7).value = proveedor.condicionHabitual
  fila.getCell(8).value = dias
  fila.getCell(9).value = proveedor.flete
  fila.getCell(10).value = proveedor.direccion.calleAltura.trim()
  fila.getCell(11).value = proveedor.direccion.barrioZona.trim()
  fila.getCell(12).value = proveedor.direccion.provincia.trim()
  fila.getCell(13).value = serializarContactosIds(proveedor.contactosIds)
  fila.commit()
}

const leerFilaProveedor = (fila: ExcelJS.Row): Proveedor | null => {
  const id = leerTextoCelda(fila.getCell(1).value)
  const nombreFantasia = leerTextoCelda(fila.getCell(2).value)
  const razonSocial = leerTextoCelda(fila.getCell(3).value)
  if (!id && !nombreFantasia && !razonSocial) return null

  const condicionHabitual = normalizarCondicionCompra(
    leerTextoCelda(fila.getCell(7).value)
  )

  return {
    id: id || crypto.randomUUID(),
    nombreFantasia,
    razonSocial,
    cuit: leerTextoCelda(fila.getCell(4).value),
    descripcion: leerTextoCelda(fila.getCell(5).value),
    tipo: normalizarTipoProveedor(leerTextoCelda(fila.getCell(6).value)),
    condicionHabitual,
    diasEcheq: admiteDiasEcheq(condicionHabitual)
      ? leerNumeroCelda(fila.getCell(8).value)
      : null,
    flete: normalizarTipoFlete(leerTextoCelda(fila.getCell(9).value)),
    direccion: {
      calleAltura: leerTextoCelda(fila.getCell(10).value),
      barrioZona: leerTextoCelda(fila.getCell(11).value),
      provincia: leerTextoCelda(fila.getCell(12).value)
    },
    contactosIds: parsearContactosIds(leerTextoCelda(fila.getCell(13).value))
  }
}

const escribirFilaContacto = (
  fila: ExcelJS.Row,
  contacto: ContactoProveedor
): void => {
  fila.getCell(1).value = contacto.id
  fila.getCell(2).value = contacto.proveedorId
  fila.getCell(3).value = contacto.empresa.toUpperCase().trim()
  fila.getCell(4).value = contacto.nombreApellido.trim()
  fila.getCell(5).value = contacto.areaCargo.trim()
  fila.getCell(6).value = contacto.telefono.trim()
  fila.getCell(7).value = contacto.celular.trim()
  fila.getCell(8).value = contacto.email.trim()
  fila.commit()
}

const leerFilaContacto = (fila: ExcelJS.Row): ContactoProveedor | null => {
  const id = leerTextoCelda(fila.getCell(1).value)
  const proveedorId = leerTextoCelda(fila.getCell(2).value)
  const nombreApellido = leerTextoCelda(fila.getCell(4).value)
  if (!id && !nombreApellido) return null

  return {
    id: id || crypto.randomUUID(),
    proveedorId,
    empresa: leerTextoCelda(fila.getCell(3).value),
    nombreApellido,
    areaCargo: leerTextoCelda(fila.getCell(5).value),
    telefono: leerTextoCelda(fila.getCell(6).value),
    celular: leerTextoCelda(fila.getCell(7).value),
    email: leerTextoCelda(fila.getCell(8).value)
  }
}

export const inicializarExcelProveedores = async (): Promise<void> => {
  await abrirOCrearWorkbook()
}

export const obtenerDatosProveedores = async (): Promise<{
  proveedores: Proveedor[]
  contactos: ContactoProveedor[]
}> => {
  const workbook = await abrirOCrearWorkbook()

  const hojaProveedores = workbook.getWorksheet(HOJA_PROVEEDORES)
  if (!hojaProveedores) {
    throw new Error(`No se encontró la hoja "${HOJA_PROVEEDORES}" en proveedores.xlsx`)
  }

  const hojaContactos = workbook.getWorksheet(HOJA_CONTACTOS)
  if (!hojaContactos) {
    throw new Error(`No se encontró la hoja "${HOJA_CONTACTOS}" en proveedores.xlsx`)
  }

  const proveedores: Proveedor[] = []
  hojaProveedores.eachRow((fila, numeroFila) => {
    if (numeroFila === 1) return
    const proveedor = leerFilaProveedor(fila)
    if (proveedor) {
      proveedores.push(proveedor)
    }
  })

  const contactos: ContactoProveedor[] = []
  hojaContactos.eachRow((fila, numeroFila) => {
    if (numeroFila === 1) return
    const contacto = leerFilaContacto(fila)
    if (contacto) {
      contactos.push(contacto)
    }
  })

  return { proveedores, contactos }
}

export const agregarProveedor = async (
  datosProveedor: Omit<Proveedor, 'id'>
): Promise<Proveedor> => {
  const workbook = await abrirOCrearWorkbook()
  const hoja = workbook.getWorksheet(HOJA_PROVEEDORES)
  if (!hoja) {
    throw new Error(`No se encontró la hoja "${HOJA_PROVEEDORES}" en proveedores.xlsx`)
  }

  const nuevoProveedor: Proveedor = {
    ...datosProveedor,
    id: crypto.randomUUID(),
    nombreFantasia: datosProveedor.nombreFantasia.toUpperCase().trim(),
    razonSocial: datosProveedor.razonSocial.toUpperCase().trim()
  }

  const ultimaFila = obtenerUltimaFilaConDatos(hoja)
  escribirFilaProveedor(hoja.getRow(ultimaFila + 1), nuevoProveedor)
  await guardarWorkbook(workbook)
  await crearCarpetaProveedor(nuevoProveedor.nombreFantasia)

  return nuevoProveedor
}

export const actualizarProveedor = async (
  proveedorActualizado: Proveedor
): Promise<void> => {
  const workbook = await abrirOCrearWorkbook()
  const hojaProveedores = workbook.getWorksheet(HOJA_PROVEEDORES)
  if (!hojaProveedores) {
    throw new Error(`No se encontró la hoja "${HOJA_PROVEEDORES}" en proveedores.xlsx`)
  }

  let filaEncontrada: ExcelJS.Row | null = null
  hojaProveedores.eachRow((fila, numeroFila) => {
    if (numeroFila === 1 || filaEncontrada) return
    if (leerTextoCelda(fila.getCell(1).value) === proveedorActualizado.id) {
      filaEncontrada = fila
    }
  })

  if (!filaEncontrada) {
    throw new Error(
      `No se encontró el proveedor con ID ${proveedorActualizado.id} en proveedores.xlsx`
    )
  }

  escribirFilaProveedor(filaEncontrada, proveedorActualizado)

  const hojaContactos = workbook.getWorksheet(HOJA_CONTACTOS)
  if (hojaContactos) {
    const nombreEmpresaNormalizado = proveedorActualizado.nombreFantasia
      .toUpperCase()
      .trim()
    hojaContactos.eachRow((fila, numeroFila) => {
      if (numeroFila === 1) return
      if (leerTextoCelda(fila.getCell(2).value) === proveedorActualizado.id) {
        fila.getCell(3).value = nombreEmpresaNormalizado
        fila.commit()
      }
    })
  }

  await guardarWorkbook(workbook)
}

export const eliminarProveedor = async (proveedorId: string): Promise<void> => {
  const workbook = await abrirOCrearWorkbook()
  const hojaProveedores = workbook.getWorksheet(HOJA_PROVEEDORES)
  if (!hojaProveedores) {
    throw new Error(`No se encontró la hoja "${HOJA_PROVEEDORES}" en proveedores.xlsx`)
  }

  let indiceFilaEliminar: number | null = null
  hojaProveedores.eachRow((fila, numeroFila) => {
    if (numeroFila === 1 || indiceFilaEliminar !== null) return
    if (leerTextoCelda(fila.getCell(1).value) === proveedorId) {
      indiceFilaEliminar = numeroFila
    }
  })

  if (indiceFilaEliminar === null) {
    throw new Error(`No se encontró el proveedor con ID ${proveedorId} para eliminar`)
  }

  hojaProveedores.spliceRows(indiceFilaEliminar, 1)

  const hojaContactos = workbook.getWorksheet(HOJA_CONTACTOS)
  if (hojaContactos) {
    const filasContactosEliminar: number[] = []
    hojaContactos.eachRow((fila, numeroFila) => {
      if (numeroFila === 1) return
      if (leerTextoCelda(fila.getCell(2).value) === proveedorId) {
        filasContactosEliminar.push(numeroFila)
      }
    })

    for (let i = filasContactosEliminar.length - 1; i >= 0; i--) {
      hojaContactos.spliceRows(filasContactosEliminar[i], 1)
    }
  }

  await guardarWorkbook(workbook)
}

export const agregarContacto = async (
  datosContacto: Omit<ContactoProveedor, 'id'>
): Promise<ContactoProveedor> => {
  const workbook = await abrirOCrearWorkbook()
  const hojaContactos = workbook.getWorksheet(HOJA_CONTACTOS)
  const hojaProveedores = workbook.getWorksheet(HOJA_PROVEEDORES)
  if (!hojaContactos || !hojaProveedores) {
    throw new Error('Faltan hojas requeridas en proveedores.xlsx')
  }

  const nuevoContacto: ContactoProveedor = {
    ...datosContacto,
    id: crypto.randomUUID(),
    empresa: datosContacto.empresa.toUpperCase().trim()
  }

  const ultimaFilaContacto = obtenerUltimaFilaConDatos(hojaContactos)
  escribirFilaContacto(
    hojaContactos.getRow(ultimaFilaContacto + 1),
    nuevoContacto
  )

  hojaProveedores.eachRow((fila, numeroFila) => {
    if (numeroFila === 1) return
    if (leerTextoCelda(fila.getCell(1).value) === nuevoContacto.proveedorId) {
      const idsActuales = parsearContactosIds(
        leerTextoCelda(fila.getCell(13).value)
      )
      fila.getCell(13).value = serializarContactosIds([
        ...idsActuales,
        nuevoContacto.id
      ])
      fila.commit()
    }
  })

  await guardarWorkbook(workbook)
  return nuevoContacto
}

export const actualizarContacto = async (
  contactoActualizado: ContactoProveedor
): Promise<void> => {
  const workbook = await abrirOCrearWorkbook()
  const hojaContactos = workbook.getWorksheet(HOJA_CONTACTOS)
  if (!hojaContactos) {
    throw new Error(`No se encontró la hoja "${HOJA_CONTACTOS}" en proveedores.xlsx`)
  }

  let filaEncontrada: ExcelJS.Row | null = null
  hojaContactos.eachRow((fila, numeroFila) => {
    if (numeroFila === 1 || filaEncontrada) return
    if (leerTextoCelda(fila.getCell(1).value) === contactoActualizado.id) {
      filaEncontrada = fila
    }
  })

  if (!filaEncontrada) {
    throw new Error(
      `No se encontró el contacto con ID ${contactoActualizado.id} en proveedores.xlsx`
    )
  }

  escribirFilaContacto(filaEncontrada, contactoActualizado)
  await guardarWorkbook(workbook)
}

export const eliminarContacto = async (
  contactoId: string,
  proveedorId: string
): Promise<void> => {
  const workbook = await abrirOCrearWorkbook()
  const hojaContactos = workbook.getWorksheet(HOJA_CONTACTOS)
  const hojaProveedores = workbook.getWorksheet(HOJA_PROVEEDORES)
  if (!hojaContactos || !hojaProveedores) {
    throw new Error('Faltan hojas requeridas en proveedores.xlsx')
  }

  let indiceFilaEliminar: number | null = null
  hojaContactos.eachRow((fila, numeroFila) => {
    if (numeroFila === 1 || indiceFilaEliminar !== null) return
    if (leerTextoCelda(fila.getCell(1).value) === contactoId) {
      indiceFilaEliminar = numeroFila
    }
  })

  if (indiceFilaEliminar === null) {
    throw new Error(`No se encontró el contacto con ID ${contactoId} para eliminar`)
  }

  hojaContactos.spliceRows(indiceFilaEliminar, 1)

  hojaProveedores.eachRow((fila, numeroFila) => {
    if (numeroFila === 1) return
    if (leerTextoCelda(fila.getCell(1).value) === proveedorId) {
      const idsRestantes = parsearContactosIds(
        leerTextoCelda(fila.getCell(13).value)
      ).filter((id) => id !== contactoId)
      fila.getCell(13).value = serializarContactosIds(idsRestantes)
      fila.commit()
    }
  })

  await guardarWorkbook(workbook)
}
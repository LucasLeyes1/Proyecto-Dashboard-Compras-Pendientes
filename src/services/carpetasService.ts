import { isTauri } from '@tauri-apps/api/core'
import { exists, mkdir } from '@tauri-apps/plugin-fs'
import { openPath } from '@tauri-apps/plugin-opener'

const RUTA_BASE_COMPRAS = '\\\\172.31.50.17\\ElPortugues\\EMPRESAS\\COMPRAS\\COMPRAS'

const RUTA_BASE_PROVEEDORES =
  '\\\\172.31.50.17\\ElPortugues\\EMPRESAS\\COMERCIAL\\PROVEDORES'

const sanitizarNombreCarpeta = (nombre: string): string =>
  nombre
    .toUpperCase()
    .trim()
    .replace(/[\\/:*?"<>|]/g, '-')
    .replace(/\.+$/, '')
    .trim()

export const construirRutaCarpetaCompra = (
  nCompra: number | null,
  proveedor: string
): string => {
  const numero = nCompra ?? 0
  const proveedorLimpio = sanitizarNombreCarpeta(proveedor.toUpperCase())
  const nombreCarpeta = `OC#${numero} - ${proveedorLimpio}`

  return `${RUTA_BASE_COMPRAS}\\${nombreCarpeta}`
}

export const crearCarpetaCompra = async (
  nCompra: number | null,
  proveedor: string
): Promise<string> => {
  if (!isTauri()) {
    throw new Error('La aplicación está abierta en el navegador y no en Tauri')
  }

  const rutaCarpeta = construirRutaCarpetaCompra(nCompra, proveedor)
  await mkdir(rutaCarpeta, { recursive: false })
  return rutaCarpeta
}
export const abrirCarpetaCompra = async (
  nCompra: number | null,
  proveedor: string
): Promise<void> => {
  if (!isTauri()) {
    throw new Error('La aplicación está abierta en el navegador y no en Tauri')
  }

  const rutaCarpeta = construirRutaCarpetaCompra(nCompra, proveedor)
  await openPath(rutaCarpeta)
}


export const crearCarpetaProveedor = async (
  nombreFantasia: string
): Promise<string> => {
  const nombreLimpio = sanitizarNombreCarpeta(nombreFantasia)
  if (!nombreLimpio) {
    throw new Error('El nombre del proveedor no es válido para crear una carpeta')
  }

  const rutaCarpeta = `${RUTA_BASE_PROVEEDORES}\\${nombreLimpio}`
  const yaExiste = await exists(rutaCarpeta)

  if (!yaExiste) {
    await mkdir(rutaCarpeta, { recursive: true })
  }

  return rutaCarpeta
}

export const abrirCarpetaProveedor = async (
  nombreFantasia: string
): Promise<void> => {
  const nombreLimpio = sanitizarNombreCarpeta(nombreFantasia)
  const rutaCarpeta = `${RUTA_BASE_PROVEEDORES}\\${nombreLimpio}`
  await openPath(rutaCarpeta)
}
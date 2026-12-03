import { isTauri } from '@tauri-apps/api/core'
import { mkdir } from '@tauri-apps/plugin-fs'
import { openPath } from '@tauri-apps/plugin-opener'

const RUTA_BASE_COMPRAS = '\\\\172.31.50.17\\ElPortugues\\EMPRESAS\\COMPRAS\\COMPRAS'

const sanitizarNombreCarpeta = (texto: string): string =>
  texto
    .replace(/[\\/:*?"<>|]/g, '-')
    .replace(/\.+$/g, '')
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
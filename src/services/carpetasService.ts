import { isTauri } from '@tauri-apps/api/core'
import { mkdir } from '@tauri-apps/plugin-fs'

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
  const rutaCarpeta = construirRutaCarpetaCompra(nCompra, proveedor)

  if (!isTauri()) return rutaCarpeta

  await mkdir(rutaCarpeta, { recursive: true })
  return rutaCarpeta
}
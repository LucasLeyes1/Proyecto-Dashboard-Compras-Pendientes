import { createContext, useContext, useState, type ReactNode } from 'react'
import { crearCarpetaCompra } from '../services/carpetasService'
import {
  actualizarCompra,
  agregarCompra,
  eliminarCompra,
  obtenerCompras,
  obtenerSiguienteNumeroOC,
  type Compra
} from '../services/excelService'

interface ComprasContextValue {
  compras: Compra[]
  cargando: boolean
  sincronizado: boolean
  siguienteNumeroOC: number
  cargarCompras: () => Promise<void>
  crearNuevaCompra: (datos: Omit<Compra, 'id'>) => Promise<void>
  editarCompra: (compraActualizada: Compra) => Promise<void>
  borrarCompra: (id: string) => Promise<void>
}

const ComprasContext = createContext<ComprasContextValue | null>(null)

export function ComprasProvider({ children }: { children: ReactNode }) {
  const [compras, setCompras] = useState<Compra[]>([])
  const [cargando, setCargando] = useState(false)
  const [sincronizado, setSincronizado] = useState(false)

  const cargarCompras = async () => {
    setCargando(true)
    try {
      const datos = await obtenerCompras()
      setCompras(datos)
      setSincronizado(true)
    } finally {
      setCargando(false)
    }
  }

  const crearNuevaCompra = async (datos: Omit<Compra, 'id'>) => {
    setCargando(true)
    try {
      const nuevaCompra = await agregarCompra(datos)
      await crearCarpetaCompra(nuevaCompra.nCompra, nuevaCompra.proveedor)
      setCompras((prev) => [...prev, nuevaCompra])
      setSincronizado(true)
    } finally {
      setCargando(false)
    }
  }

  const editarCompra = async (compraActualizada: Compra) => {
    setCargando(true)
    try {
      await actualizarCompra(compraActualizada)
      setCompras((prev) =>
        prev.map((item) =>
          item.id === compraActualizada.id ? compraActualizada : item
        )
      )
    } finally {
      setCargando(false)
    }
  }

  const borrarCompra = async (id: string) => {
    setCargando(true)
    try {
      await eliminarCompra(id)
      setCompras((prev) => prev.filter((item) => item.id !== id))
    } finally {
      setCargando(false)
    }
  }

  const siguienteNumeroOC = obtenerSiguienteNumeroOC(compras)

  return (
    <ComprasContext.Provider
      value={{
        compras,
        cargando,
        sincronizado,
        siguienteNumeroOC,
        cargarCompras,
        crearNuevaCompra,
        editarCompra,
        borrarCompra
      }}
    >
      {children}
    </ComprasContext.Provider>
  )
}

export const useCompras = (): ComprasContextValue => {
  const contexto = useContext(ComprasContext)
  if (!contexto) {
    throw new Error('useCompras debe utilizarse dentro de un ComprasProvider')
  }
  return contexto
}
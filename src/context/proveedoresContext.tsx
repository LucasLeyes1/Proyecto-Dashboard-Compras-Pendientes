import { createContext, useContext, useState, type ReactNode } from 'react'
import type { ContactoProveedor, Proveedor } from '../dominio/proveedores'
import {
  actualizarContacto,
  actualizarProveedor,
  agregarContacto,
  agregarProveedor,
  eliminarContacto,
  eliminarProveedor,
  obtenerDatosProveedores
} from '../services/proveedoresServiceExcel'

interface ProveedoresContextValue {
  proveedores: Proveedor[]
  contactos: ContactoProveedor[]
  cargando: boolean
  sincronizado: boolean
  cargarProveedores: () => Promise<void>
  crearNuevoProveedor: (datos: Omit<Proveedor, 'id'>) => Promise<Proveedor>
  editarProveedor: (proveedorActualizado: Proveedor) => Promise<void>
  borrarProveedor: (proveedorId: string) => Promise<void>
  crearNuevoContacto: (
    datos: Omit<ContactoProveedor, 'id'>
  ) => Promise<ContactoProveedor>
  editarContacto: (contactoActualizado: ContactoProveedor) => Promise<void>
  borrarContacto: (contactoId: string, proveedorId: string) => Promise<void>
}

const ProveedoresContext = createContext<ProveedoresContextValue | null>(null)

export function ProveedoresProvider({ children }: { children: ReactNode }) {
  const [proveedores, setProveedores] = useState<Proveedor[]>([])
  const [contactos, setContactos] = useState<ContactoProveedor[]>([])
  const [cargando, setCargando] = useState(false)
  const [sincronizado, setSincronizado] = useState(false)

  const cargarProveedores = async () => {
    setCargando(true)
    try {
      const datos = await obtenerDatosProveedores()
      setProveedores(datos.proveedores)
      setContactos(datos.contactos)
      setSincronizado(true)
    } finally {
      setCargando(false)
    }
  }

  const crearNuevoProveedor = async (datos: Omit<Proveedor, 'id'>) => {
    setCargando(true)
    try {
      const creado = await agregarProveedor(datos)
      setProveedores((prev) => [...prev, creado])
      setSincronizado(true)
      return creado
    } finally {
      setCargando(false)
    }
  }

  const editarProveedor = async (proveedorActualizado: Proveedor) => {
    setCargando(true)
    try {
      await actualizarProveedor(proveedorActualizado)
      setProveedores((prev) =>
        prev.map((item) =>
          item.id === proveedorActualizado.id ? proveedorActualizado : item
        )
      )
      setContactos((prev) =>
        prev.map((c) =>
          c.proveedorId === proveedorActualizado.id
            ? { ...c, empresa: proveedorActualizado.nombreFantasia.toUpperCase().trim() }
            : c
        )
      )
    } finally {
      setCargando(false)
    }
  }

  const borrarProveedor = async (proveedorId: string) => {
    setCargando(true)
    try {
      await eliminarProveedor(proveedorId)
      setProveedores((prev) => prev.filter((item) => item.id !== proveedorId))
      setContactos((prev) =>
        prev.filter((item) => item.proveedorId !== proveedorId)
      )
    } finally {
      setCargando(false)
    }
  }

  const crearNuevoContacto = async (datos: Omit<ContactoProveedor, 'id'>) => {
    setCargando(true)
    try {
      const creado = await agregarContacto(datos)
      setContactos((prev) => [...prev, creado])
      setProveedores((prev) =>
        prev.map((p) =>
          p.id === creado.proveedorId
            ? {
                ...p,
                contactosIds: Array.from(new Set([...p.contactosIds, creado.id]))
              }
            : p
        )
      )
      return creado
    } finally {
      setCargando(false)
    }
  }

  const editarContacto = async (contactoActualizado: ContactoProveedor) => {
    setCargando(true)
    try {
      await actualizarContacto(contactoActualizado)
      setContactos((prev) =>
        prev.map((item) =>
          item.id === contactoActualizado.id ? contactoActualizado : item
        )
      )
    } finally {
      setCargando(false)
    }
  }

  const borrarContacto = async (contactoId: string, proveedorId: string) => {
    setCargando(true)
    try {
      await eliminarContacto(contactoId, proveedorId)
      setContactos((prev) => prev.filter((item) => item.id !== contactoId))
      setProveedores((prev) =>
        prev.map((p) =>
          p.id === proveedorId
            ? {
                ...p,
                contactosIds: p.contactosIds.filter((id) => id !== contactoId)
              }
            : p
        )
      )
    } finally {
      setCargando(false)
    }
  }

  return (
    <ProveedoresContext.Provider
      value={{
        proveedores,
        contactos,
        cargando,
        sincronizado,
        cargarProveedores,
        crearNuevoProveedor,
        editarProveedor,
        borrarProveedor,
        crearNuevoContacto,
        editarContacto,
        borrarContacto
      }}
    >
      {children}
    </ProveedoresContext.Provider>
  )
}

export const useProveedores = (): ProveedoresContextValue => {
  const contexto = useContext(ProveedoresContext)
  if (!contexto) {
    throw new Error(
      'useProveedores debe utilizarse dentro de un ProveedoresProvider'
    )
  }
  return contexto
}
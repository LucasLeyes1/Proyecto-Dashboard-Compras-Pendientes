import { useState } from 'react'
import { NativeSelect } from '@chakra-ui/react'
import { ESTADOS_COMPRA, type EstadoCompra } from '../dominio/opciones'

interface EstadoSelectProps {
  estadoActual: string
  onCambiarEstado?: (nuevoEstado: EstadoCompra) => void
}

export default function EstadoSelect({
  estadoActual,
  onCambiarEstado
}: EstadoSelectProps) {
  const [estadoSeleccionado, setEstadoSeleccionado] = useState<string>('')

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const nuevoValor = e.target.value
    setEstadoSeleccionado(nuevoValor)
    if (nuevoValor && onCambiarEstado) {
      onCambiarEstado(nuevoValor as EstadoCompra)
    }
  }

  return (
    <NativeSelect.Root size="xs" width="125px">
      <NativeSelect.Field
        placeholder={estadoActual}
        value={estadoSeleccionado}
        onChange={handleChange}
      >
        {ESTADOS_COMPRA.map((opcion) => (
          <option key={opcion} value={opcion}>
            {opcion}
          </option>
        ))}
      </NativeSelect.Field>
      <NativeSelect.Indicator />
    </NativeSelect.Root>
  )
}
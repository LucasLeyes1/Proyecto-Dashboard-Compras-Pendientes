import { useState } from 'react'
import { Input } from '@chakra-ui/react'

interface FechaInputProps {
  fechaInicial: Date  | null 
  onCambiarFecha?: (nuevaFecha: Date) => void
}

// Convierte un Date a "YYYY-MM-DD" respetando la hora local
function formatearFechaParaInput(fecha: Date | null | undefined): string {
  if (!fecha) return ''
  const anio = fecha.getFullYear()
  const mes = String(fecha.getMonth() + 1).padStart(2, '0')
  const dia = String(fecha.getDate()).padStart(2, '0')
  return `${anio}-${mes}-${dia}`
}

export default function FechaInput({
  fechaInicial,
  onCambiarFecha,
}: FechaInputProps) {
  const [fecha, setFecha] = useState<string>(
    formatearFechaParaInput(fechaInicial)
  )

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const nuevoValor = e.target.value; // Formato "YYYY-MM-DD"
    setFecha(nuevoValor);

    if (onCambiarFecha && nuevoValor) {
      const [anio, mes, dia] = nuevoValor.split('-').map(Number)
      // Creamos el Date en hora local para evitar desfases
      onCambiarFecha(new Date(anio, mes - 1, dia))
    }
  }

  return (
    <Input
      type="date"
      size="xs"
      width="92px"
      px={1.5}
      fontSize="xs"
      textAlign="center"
      cursor="pointer"
      value={fecha}
      onChange={handleChange}
      onClick={(e) => e.currentTarget.showPicker?.()}
      css={{
        '&::-webkit-calendar-picker-indicator': {
          display: 'none',
          WebkitAppearance: 'none',
        },
      }}
    />
  )
}
import { useState } from 'react'
import { Input } from '@chakra-ui/react'

interface FechaInputProps {
  fechaInicial: string
  onCambiarFecha: (nuevaFecha: string) => void
  disabled?: boolean
}

const formatearFechaParaInput = (
  fecha: Date | string | null | undefined
): string => {
  if (!fecha) return ''

  if (typeof fecha === 'string') {
    if (/^\d{4}-\d{2}-\d{2}/.test(fecha)) {
      return fecha.slice(0, 10)
    }
    const fechaParseada = new Date(fecha)
    if (Number.isNaN(fechaParseada.getTime())) return ''
    return fechaParseada.toISOString().slice(0, 10)
  }

  if (fecha instanceof Date && !Number.isNaN(fecha.getTime())) {
    const anio = fecha.getFullYear()
    const mes = String(fecha.getMonth() + 1).padStart(2, '0')
    const dia = String(fecha.getDate()).padStart(2, '0')
    return `${anio}-${mes}-${dia}`
  }

  return ''
}

export default function FechaInput({
  fechaInicial,
  onCambiarFecha,
  disabled = false
}: FechaInputProps) {
  const [fecha, setFecha] = useState<string>(
    formatearFechaParaInput(fechaInicial)
  )

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (disabled) return
    const nuevoValor = e.target.value
    setFecha(nuevoValor)
    onCambiarFecha?.(nuevoValor)
  }

  return (
    <Input
      type="date"
      size="xs"
      width="90px"
      px={1}
      fontSize="xs"
      textAlign="center"
      disabled={disabled}
      cursor={disabled ? 'not-allowed' : 'pointer'}
      value={fecha}
      onChange={handleChange}
      onClick={(e) => {
        if (!disabled) {
          e.currentTarget.showPicker?.()
        }
      }}
      css={{
        '&::-webkit-calendar-picker-indicator': {
          display: 'none',
          WebkitAppearance: 'none'
        }
      }}
    />
  )
}
import { useRef, useState } from 'react'
import { Box, Input } from '@chakra-ui/react'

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

const formatearFechaVisual = (fechaIso: string): string => {
  if (!fechaIso) return '-'
  const [anio, mes, dia] = fechaIso.slice(0, 10).split('-')
  if (!anio || !mes || !dia) return '-'
  return `${dia}/${mes}/${anio}`
}

export default function FechaInput({
  fechaInicial,
  onCambiarFecha,
  disabled = false
}: FechaInputProps) {
  const [fecha, setFecha] = useState<string>(
    formatearFechaParaInput(fechaInicial)
  )
  const [editando, setEditando] = useState<boolean>(false)
  const pickerAbiertoRef = useRef<boolean>(false)

  const estaEditando = editando && !disabled

  const iniciarEdicion = () => {
    if (disabled) return
    pickerAbiertoRef.current = false
    setEditando(true)
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (disabled) return
    const nuevoValor = e.target.value
    setFecha(nuevoValor)
    onCambiarFecha?.(nuevoValor)
  }

  if (estaEditando) {
    return (
      <Input
        ref={(el) => {
          if (el && !pickerAbiertoRef.current) {
            pickerAbiertoRef.current = true
            try {
              el.showPicker?.()
            } catch {
              // Si el navegador bloquea la apertura automática, queda enfocado para escribir
            }
          }
        }}
        autoFocus
        type="date"
        size="xs"
        width="80px"
        px={1}
        fontSize="xs"
        textAlign="center"
        value={fecha}
        onChange={handleChange}
        onBlur={() => setEditando(false)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === 'Escape') {
            setEditando(false)
          }
        }}
        onClick={(e) => e.currentTarget.showPicker?.()}
        css={{
          '&::-webkit-calendar-picker-indicator': {
            display: 'none',
            WebkitAppearance: 'none'
          }
        }}
      />
    )
  }

  return (
    <Box
      w="80px"
      h="24px"
      px={1}
      display="flex"
      alignItems="center"
      justifyContent="center"
      fontSize="xs"
      rounded="sm"
      userSelect="none"
      color={disabled || !fecha ? 'gray.400' : 'gray.800'}
      cursor={disabled ? 'not-allowed' : 'pointer'}
      _hover={disabled ? undefined : { bg: 'gray.100' }}
      title={
        disabled
          ? 'No aplica para este método de pago'
          : fecha
            ? 'Clic para cambiar fecha'
            : 'Clic para cargar fecha'
      }
      onClick={iniciarEdicion}
    >
      {formatearFechaVisual(fecha)}
    </Box>
  )
}
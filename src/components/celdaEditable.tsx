import { useState } from 'react'
import {
  Box,
  Button,
  HStack,
  Input,
  Popover,
  Portal,
  Textarea
} from '@chakra-ui/react'

interface CeldaEditableProps {
  valorInicial: string | number
  tipo?: 'text' | 'number'
  formatear?: (valor: string | number) => string
  textAlign?: 'left' | 'right'
  maxW?: string
  multilinea?: boolean
  onConfirmar: (nuevoValor: string) => void
}

export default function CeldaEditable({
  valorInicial,
  tipo = 'text',
  formatear,
  textAlign = 'left',
  maxW,
  multilinea = false,
  onConfirmar
}: CeldaEditableProps) {
  const [editando, setEditando] = useState<boolean>(false)
  const [valor, setValor] = useState<string>(String(valorInicial ?? ''))

  const iniciarEdicion = () => {
    setValor(String(valorInicial ?? ''))
    setEditando(true)
  }

  const confirmarCambio = () => {
    setEditando(false)
    if (valor !== String(valorInicial ?? '')) {
      onConfirmar(valor)
    }
  }

  const cancelarCambio = () => {
    setValor(String(valorInicial ?? ''))
    setEditando(false)
  }

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      confirmarCambio()
    } else if (e.key === 'Escape') {
      e.preventDefault()
      cancelarCambio()
    }
  }

  if (editando && !multilinea) {
    return (
      <Input
        autoFocus
        type={tipo}
        step={tipo === 'number' ? '0.01' : undefined}
        size="xs"
        textAlign={textAlign}
        value={valor}
        onChange={(e) => setValor(e.target.value)}
        onBlur={confirmarCambio}
        onKeyDown={handleKeyDown}
      />
    )
  }

  const celdaVisual = (
    <Box
      cursor="pointer"
      px={1.5}
      py={0.5}
      rounded="sm"
      textAlign={textAlign}
      maxW={maxW}
      overflow={maxW ? 'hidden' : undefined}
      textOverflow={maxW ? 'ellipsis' : undefined}
      whiteSpace={maxW || tipo === 'number' ? 'nowrap' : 'normal'}
      _hover={{ bg: 'gray.100' }}
      title={
        valorInicial
          ? `${String(valorInicial)} (Clic para editar)`
          : 'Clic para editar'
      }
      onClick={iniciarEdicion}
    >
      {formatear ? formatear(valorInicial) : String(valorInicial || '-')}
    </Box>
  )

  if (!multilinea) {
    return celdaVisual
  }

  return (
    <Popover.Root
      open={editando}
      onOpenChange={(e) => {
        if (!e.open) confirmarCambio()
      }}
      positioning={{ placement: 'bottom-start' }}
    >
      <Popover.Anchor>{celdaVisual}</Popover.Anchor>

      <Portal>
        <Popover.Positioner>
          <Popover.Content width="320px" bg="white" shadow="lg" p={3}>
            <Popover.Body p={0}>
              <Textarea
                autoFocus
                size="sm"
                rows={4}
                placeholder="Escribí el detalle..."
                value={valor}
                onChange={(e) => setValor(e.target.value)}
                onKeyDown={handleKeyDown}
              />
            </Popover.Body>

            <Popover.Footer
              p={0}
              pt={2}
              borderTopWidth="0"
              justifyContent="flex-end"
            >
              <HStack gap={1.5}>
                <Button size="xs" variant="ghost" onClick={cancelarCambio}>
                  Cancelar
                </Button>
                <Button
                  size="xs"
                  colorPalette="blue"
                  onClick={confirmarCambio}
                >
                  Listo
                </Button>
              </HStack>
            </Popover.Footer>
          </Popover.Content>
        </Popover.Positioner>
      </Portal>
    </Popover.Root>
  )
}
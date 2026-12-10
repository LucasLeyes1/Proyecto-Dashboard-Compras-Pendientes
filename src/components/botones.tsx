import { Button, VStack, HStack, IconButton } from '@chakra-ui/react'
import{useState} from 'react'
import ConfirmarEliminacionDialog from './ventanaEliminacion'
import { abrirCarpetaCompra } from '../services/carpetasService'
interface AccionesCompraProps {
  puedeActualizar: boolean
  nCompra: number | null
  proveedor: string
  onActualizar?: () => void
  onEliminar: () => void
}

export default function AccionesCompra({
  puedeActualizar,
  nCompra,
  proveedor,
  onActualizar,
  onEliminar,
}: AccionesCompraProps) {
  const [mostrarConfirmacion, setMostrarConfirmacion] = useState<boolean>(false);

  const handleConfirmarEliminacion = () => {
    setMostrarConfirmacion(false)
    onEliminar() // <-- Esta línea es la que dispara el borrado en TablaCompras
  }

  const handleAbrirCarpeta = async () => {
    try {
      await abrirCarpetaCompra(nCompra, proveedor)
    } catch (error) {
      console.error('Error al abrir la carpeta de la compra:', error)
      alert(`No se pudo abrir la carpeta (verificá que exista): ${String(error)}`)
    }
  }

  return (
    <>
      <VStack gap={1.5} alignItems="stretch" w="fit-content">
        <Button
          size="xs"
          colorPalette="blue"
          disabled={!puedeActualizar}
          onClick={onActualizar}
          w="full"
        >
          Actualizar
        </Button>

      <HStack gap={1.5}>
        <IconButton
          aria-label="Abrir carpeta"
          size="xs"
          variant="outline"
          flex={1}
          onClick={handleAbrirCarpeta}
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" />
          </svg>
          </IconButton>

            <IconButton
              aria-label="Eliminar compra"
              size="xs"
              variant="outline"
              colorPalette="red"
              flex={1}
              onClick={onEliminar}
            >
            <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M3 6h18" />
            <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
            <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
            <line x1="10" x2="10" y1="11" y2="17" />
            <line x1="14" x2="14" y1="11" y2="17" />
          </svg>
          </IconButton>
        </HStack>
      </VStack>

      {mostrarConfirmacion && (
        <ConfirmarEliminacionDialog
          nCompra={nCompra}
          proveedor={proveedor}
          onConfirmar={handleConfirmarEliminacion}
          onCancelar={() => setMostrarConfirmacion(false)}
        />
      )}
    </>
  )
}
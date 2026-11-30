import { Button, HStack, IconButton } from '@chakra-ui/react';

interface AccionesCompraProps {
  puedeActualizar: boolean;
  onActualizar?: () => void;
}

export default function AccionesCompra({
  puedeActualizar,
  onActualizar,
}: AccionesCompraProps) {
  return (
    <HStack gap={1.5} alignItems="center">
      <Button
        size="sm"
        colorPalette="blue"
        disabled={!puedeActualizar}
        onClick={onActualizar}
      >
        Actualizar
      </Button>

      <IconButton
        size="xs"
        variant="outline"
        colorPalette="gray"
        aria-label="Abrir carpeta"
        title="Abrir carpeta"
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
        size="xs"
        variant="outline"
        colorPalette="red"
        aria-label="Eliminar compra"
        title="Eliminar compra"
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
  );
}
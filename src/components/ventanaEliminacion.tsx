import { Button, Dialog, Portal, Text } from '@chakra-ui/react';

interface ConfirmarEliminacionDialogProps {
  nCompra: number | null
  proveedor: string
  onConfirmar: () => void
  onCancelar: () => void
}

export default function ConfirmarEliminacionDialog({
  nCompra,
  proveedor,
  onConfirmar,
  onCancelar,
}: ConfirmarEliminacionDialogProps) {
  return (
    <Dialog.Root
      open={true}
      onOpenChange={(e) => {
        if (!e.open) onCancelar()
      }}
      placement="center"
    >
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content>
            <Dialog.Header>
              <Dialog.Title>Eliminar orden de compra</Dialog.Title>
            </Dialog.Header>

            <Dialog.Body>
              <Text>
                ¿Está seguro de eliminar la orden de compra{' '}
                <strong>{nCompra}</strong> de <strong>{proveedor}</strong>?
              </Text>
            </Dialog.Body>

            <Dialog.Footer>
              <Button variant="outline" onClick={onCancelar}>
                Cancelar
              </Button>
              <Button colorPalette="red" onClick={onConfirmar}>
                Aceptar
              </Button>
            </Dialog.Footer>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
}
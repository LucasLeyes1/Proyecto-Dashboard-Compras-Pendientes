import { useState } from 'react';
import { Box, Input, Textarea } from '@chakra-ui/react';

interface CeldaEditableProps {
  valorInicial: string | number;
  tipo?: 'text' | 'number';
  formatear?: (valor: string | number) => string;
  textAlign?: 'left' | 'right';
  maxW?: string;
  multilinea?: boolean;
  onConfirmar: (nuevoValor: string) => void;
}

export default function CeldaEditable({
  valorInicial,
  tipo = 'text',
  formatear,
  textAlign = 'left',
  maxW,
  multilinea = false,
  onConfirmar,
}: CeldaEditableProps) {
  const [editando, setEditando] = useState<boolean>(false);
  const [valor, setValor] = useState<string>(String(valorInicial ?? ''));

  const confirmarCambio = () => {
    setEditando(false);
    if (valor !== String(valorInicial ?? '')) {
      onConfirmar(valor);
    }
  };

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      confirmarCambio();
    } else if (e.key === 'Escape') {
      setValor(String(valorInicial ?? ''));
      setEditando(false);
    }
  };

  if (editando) {
    if (multilinea) {
      return (
        <Textarea
          autoFocus
          size="xs"
          rows={3}
          minW="240px"
          value={valor}
          onChange={(e) => setValor(e.target.value)}
          onBlur={confirmarCambio}
          onKeyDown={handleKeyDown}
        />
      );
    }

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
    );
  }

  return (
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
      title={valor ? `${valor} (Clic para editar)` : 'Clic para editar'}
      onClick={() => setEditando(true)}
    >
      {formatear ? formatear(valor) : valor || '-'}
    </Box>
  );
}
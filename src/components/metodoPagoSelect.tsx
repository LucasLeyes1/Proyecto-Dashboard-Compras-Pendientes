import { NativeSelect } from '@chakra-ui/react'
import { METODOS_PAGO, type MetodoPago } from '../dominio/opciones'

interface MetodoPagoSelectProps {
  metodoActual: MetodoPago
  onCambiarMetodo: (nuevoMetodo: MetodoPago) => void;
  size?: 'xs' | 'sm' | 'md'
  width?: string;
}

export default function MetodoPagoSelect({
  metodoActual,
  onCambiarMetodo,
  size = 'xs',
  width = '130px',
}: MetodoPagoSelectProps) {
  return (
    <NativeSelect.Root size={size} width={width}>
      <NativeSelect.Field
        value={metodoActual}
        onChange={(e) => onCambiarMetodo(e.target.value as MetodoPago)}
      >
        {METODOS_PAGO.map((metodo) => (
          <option key={metodo} value={metodo}>
            {metodo}
          </option>
        ))}
      </NativeSelect.Field>
      <NativeSelect.Indicator />
    </NativeSelect.Root>
  );
}
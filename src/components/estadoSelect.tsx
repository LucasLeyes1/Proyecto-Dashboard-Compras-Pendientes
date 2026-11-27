import { useState } from 'react';
import { NativeSelect } from '@chakra-ui/react';

const ESTADOS_OPCIONES = [
  'Pendiente',
  'En proceso',
  'Entregado',
  'Pagado',
  'Cancelado',
];

interface EstadoSelectProps {
  estadoActual: string;
  onCambiarEstado?: (nuevoEstado: string) => void;
}

export default function EstadoSelect({
  estadoActual,
  onCambiarEstado,
}: EstadoSelectProps) {
  const [estadoSeleccionado, setEstadoSeleccionado] = useState<string>('');

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const nuevoValor = e.target.value;
    setEstadoSeleccionado(nuevoValor);
    if (onCambiarEstado) {
      onCambiarEstado(nuevoValor);
    }
  };

  return (
    <NativeSelect.Root size="sm" width="150px">
      <NativeSelect.Field
        placeholder={estadoActual}
        value={estadoSeleccionado}
        onChange={handleChange}
      >
        {ESTADOS_OPCIONES.map((opcion) => (
          <option key={opcion} value={opcion}>
            {opcion}
          </option>
        ))}
      </NativeSelect.Field>
      <NativeSelect.Indicator />
    </NativeSelect.Root>
  );
}
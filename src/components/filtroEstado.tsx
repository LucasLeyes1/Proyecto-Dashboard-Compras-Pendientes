import { NativeSelect } from '@chakra-ui/react';
import { ESTADOS_OPCIONES } from '../dominio/estadoOpciones';

interface FiltroEstadoProps {
  estadoSeleccionado: string;
  onCambiarFiltro: (estado: string) => void;
}

export default function FiltroEstado({
  estadoSeleccionado,
  onCambiarFiltro,
}: FiltroEstadoProps) {
  return (
    <NativeSelect.Root size="sm" width="200px">
      <NativeSelect.Field
        value={estadoSeleccionado}
        onChange={(e) => onCambiarFiltro(e.target.value)}
      >
        <option value="">Todos los estados</option>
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
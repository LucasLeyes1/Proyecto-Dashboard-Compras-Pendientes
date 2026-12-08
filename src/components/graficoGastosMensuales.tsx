import { Box, Heading } from '@chakra-ui/react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts'
import type { Compra } from '../dominio/compra'

interface GraficoGastosMensualesProps {
  compras: Compra[]
}

interface DatoMensual {
  mes: string
  mercaderia: number
  insumos: number
  servicios: number
}

const MESES = [
  'Ene',
  'Feb',
  'Mar',
  'Abr',
  'May',
  'Jun',
  'Jul',
  'Ago',
  'Sep',
  'Oct',
  'Nov',
  'Dic'
]

const formatearMoneda = (valor: number): string =>
  `$ ${Number(valor || 0).toLocaleString('es-AR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`

const formatearEjeY = (valor: number): string => {
  if (valor >= 1_000_000) return `$${(valor / 1_000_000).toFixed(1)}M`
  if (valor >= 1_000) return `$${(valor / 1_000).toFixed(0)}k`
  return `$${valor}`
}

const agruparGastosPorMes = (compras: Compra[], anio: number): DatoMensual[] => {
  const base: DatoMensual[] = MESES.map((mes) => ({
    mes,
    mercaderia: 0,
    insumos: 0,
    servicios: 0
  }))

  compras.forEach((c) => {
    if (!c.fechaPago) return

    const [anioStr, mesStr] = String(c.fechaPago).slice(0, 10).split('-')
    const anioPago = Number(anioStr)
    const indiceMes = Number(mesStr) - 1

    if (anioPago !== anio || indiceMes < 0 || indiceMes > 11) return

    const monto = Number(c.monto || 0)

    if (c.tipo === 'Mercadería') {
      base[indiceMes].mercaderia += monto
    } else if (c.tipo === 'Insumos') {
      base[indiceMes].insumos += monto
    } else if (c.tipo === 'Servicios') {
      base[indiceMes].servicios += monto
    }
  })

  return base
}

export default function GraficoGastosMensuales({
  compras
}: GraficoGastosMensualesProps) {
  const anioActual = new Date().getFullYear()
  const datosMensuales = agruparGastosPorMes(compras, anioActual)

  const totalAnual = datosMensuales.reduce(
    (acc, item) => acc + item.mercaderia + item.insumos + item.servicios,
    0
  )
  const promedioMensual = totalAnual / 12

  return (
    <Box
      bg="white"
      shadow="sm"
      rounded="md"
      borderWidth="1px"
      p={4}
      flex={1}
      minW={{ base: 'full', lg: '420px' }}
    >
      <Heading size="md" mb={3}>
        Gastos Mensuales {anioActual}
      </Heading>

      <Box w="full" h="310px">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={datosMensuales}
            margin={{ top: 18, right: 16, left: 4, bottom: 0 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="#e2e8f0"
            />
            <XAxis dataKey="mes" tick={{ fontSize: 12 }} />
            <YAxis
              tickFormatter={formatearEjeY}
              tick={{ fontSize: 12 }}
              width={65}
            />
            <Tooltip
              formatter={(value) => formatearMoneda(Number(value ?? 0))}
              contentStyle={{ fontSize: '13px', borderRadius: '6px' }}
            />
            <Legend wrapperStyle={{ fontSize: '12px' }} />

            <Bar
              dataKey="mercaderia"
              name="Mercadería"
              fill="#805ad5"
              radius={[3, 3, 0, 0]}
            />
            <Bar
              dataKey="insumos"
              name="Insumos"
              fill="#dd6b20"
              radius={[3, 3, 0, 0]}
            />
            <Bar
              dataKey="servicios"
              name="Servicios"
              fill="#0d9488"
              radius={[3, 3, 0, 0]}
            />

            <ReferenceLine
              y={promedioMensual}
              stroke="#2b6cb0"
              strokeDasharray="5 5"
              strokeWidth={2}
              label={{
                value: `Promedio: ${formatearMoneda(promedioMensual)}`,
                position: 'insideTopLeft',
                fill: '#2b6cb0',
                fontSize: 11,
                fontWeight: 600
              }}
            />
          </BarChart>
        </ResponsiveContainer>
      </Box>
    </Box>
  )
}
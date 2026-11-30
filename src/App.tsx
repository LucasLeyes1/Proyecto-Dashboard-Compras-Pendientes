import { HashRouter, Routes, Route } from 'react-router-dom'
import { Container, Heading } from '@chakra-ui/react'
import Layout from './components/layout'
import TablaCompras from './components/tablaCompras'
import {comprasMock} from './mock/datosCompraMock'
import DashBoard from './components/dashBoard'

function VistaPlaceholder({ titulo }: { titulo: string }) {
  return (
    <Container maxW="container.xl" p={5}>
      <Heading size="lg">{titulo}</Heading>
    </Container>
  );
}

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<DashBoard />} />
          <Route
            path="/compras"
            element={<TablaCompras datosIniciales={comprasMock} />}
          />
          <Route
            path="/pendientes"
            element={<VistaPlaceholder titulo="Pendientes" />}
          />
          <Route
            path="/proveedores"
            element={<VistaPlaceholder titulo="Proveedores" />}
          />
        </Route>
      </Routes>
    </HashRouter>
  );
}
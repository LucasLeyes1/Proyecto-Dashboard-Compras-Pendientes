import { Box } from '@chakra-ui/react';
import { Outlet } from 'react-router-dom';
import Navbar from './navBar.tsx'

export default function Layout() {
  return (
    <Box minH="100vh" bg="gray.50">
      <Navbar />
      <Box as="main">
        <Outlet />
      </Box>
    </Box>
  );
}
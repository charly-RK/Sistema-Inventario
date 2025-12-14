import { Toaster } from "@/components/ui/toaster";

import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AppLayout } from "@/components/layout/admin/app-layout";
import Dashboard from "@/pages/admin/Dashboard";
import Productos from "@/pages/admin/Productos";
import Inventario from "@/pages/admin/Inventario";
import NotFound from "@/pages/NotFound";
import Login from "./pages/Login";
import Perfil from "./pages/admin/perfil";
import Proveedores from "./pages/admin/Proveedores";
import Compras from "./pages/admin/Compras";
import Facturas from "./pages/admin/Facturas";


import { InicioLayout } from "./components/layout/usuarios/InicioLayout";
import ForgotPasswordForm from "./components/auth/ForgotPasswordForm";
import ResetPasswordForm from "./components/auth/ResetPasswordForm";

import Inicio from "./pages/tienda/inicio";
import Products from "./pages/tienda/productos/Productos";
import ProductDetail from "./pages/tienda/productos/ProductDetail";

import { CarritoProvider } from './context/CarritoContext'
import Ventas from "./pages/admin/Ventas";
import Usuarios from "./pages/admin/Usuarios";
import ReporteVentas from "./pages/admin/reportes/ReporteVentas";
import ReporteStockBajo from "./pages/admin/reportes/ReporteStockBajo";
import ReporteMovimientos from "./pages/admin/reportes/ReporteMovimientos";
import Notificaciones from "./pages/admin/Notificaciones";
import Historial from "./pages/admin/Historial";
import Configuracion from "./pages/admin/configuracion";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />


      <CarritoProvider>
        <BrowserRouter>
          <Routes>
            {/* Rutas con layout normal */}
            <Route element={<AppLayout />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/productos" element={<Productos />} />
              <Route path="/perfil" element={<Perfil />} />
              <Route path="/inventario" element={<Inventario />} />
              <Route path="/proveedores" element={<Proveedores />} />
              <Route path="/facturas" element={<Facturas />} />
              {/* <Route path="/compras" element={<Compras />} />
              <Route path="/ventas" element={<Ventas />} /> */}
              <Route path="/usuarios" element={<Usuarios />} />
              <Route path="/reportes/ventas" element={<ReporteVentas />} />
              <Route path="/reportes/stock-bajo" element={<ReporteStockBajo />} />
              <Route path="/reportes/movimientos" element={<ReporteMovimientos />} />
              <Route path="/notificaciones" element={<Notificaciones />} />
              <Route path="/historial" element={<Historial />} />
              <Route path="/configuracion" element={<Configuracion />} />
            </Route>

            {/* Rutas con layout de inicio */}
            <Route element={<InicioLayout />}>
              <Route path="/inicio" element={<Inicio />} />
              <Route path="/product" element={<Products />} />
              <Route path="/product/:id" element={<ProductDetail />} />
            </Route>

            {/* Login y NotFound sin layout */}
            <Route path="/" element={<Login />} />
            <Route path="/forgot-password" element={<ForgotPasswordForm />} />
            <Route path="/reset-password" element={<ResetPasswordForm />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </CarritoProvider>

    </TooltipProvider>
  </QueryClientProvider>
);

export default App;

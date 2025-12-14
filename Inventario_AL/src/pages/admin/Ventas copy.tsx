import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { FileText, Eye, Download, Search } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

import FormVentas from "@/components/ventas/form-ventas";
//import VerDetallesVenta from "@/components/ventas/ver-facturaVenta";

import { obtenerVentas, obtenerVentaPorId, crearVenta } from "@/services/ventas";
import { obtenerProductos } from "@/services/productos";
import { getUsuarioActual } from "@/services/auth";

// Interfaces
interface Usuario {
  id_usuario: number;
  nombre: string;
  correo: string;
}

interface Producto {
  id_producto: number;
  nombre: string;
  marca: string;
  modelo: string;
  precio: number;
  cantidad_disponible: number;
}

interface DetalleVenta {
  id_detalle_venta?: number;
  id_producto: number;
  cantidad: number;
  precio_unitario: number;
  subtotal: number;
  producto?: Producto;
}

interface FacturaVenta {
  id_factura_venta: number;
  id_usuario: number;
  fecha: string;
  total: number;
  estado: string;
  usuario?: Usuario;
  detalles?: DetalleVenta[];
}

export default function Ventas() {
  const [ventas, setVentas] = useState<FacturaVenta[]>([]);
  const [productos, setProductos] = useState<Producto[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [estadoFilter, setEstadoFilter] = useState("todos");
  const [modalOpen, setModalOpen] = useState(false);
  const [modalDetalleOpen, setModalDetalleOpen] = useState(false);
  const [ventaSeleccionada, setVentaSeleccionada] = useState<FacturaVenta | null>(null);
  const [loading, setLoading] = useState(false);
  const [usuarioActual, setUsuarioActual] = useState<Usuario | null>(null);
  const [fechaDesde, setFechaDesde] = useState("");
  const [fechaHasta, setFechaHasta] = useState("");

  // Usuario actual
  useEffect(() => {
    const usuario = getUsuarioActual();
    if (usuario) setUsuarioActual(usuario);
  }, []);

  // Cargar ventas
  useEffect(() => {
    const fetchVentas = async () => {
      try {
        const data = await obtenerVentas();
        setVentas(Array.isArray(data) ? data : []);
      } catch {
        setVentas([]);
      }
    };
    fetchVentas();
  }, []);

  const abrirModalNuevaVenta = async () => {
    if (!usuarioActual) return;

    try {
      setLoading(true);
      const respProductos = await obtenerProductos();
      const productosData = Array.isArray(respProductos?.productos)
        ? respProductos.productos
        : Array.isArray(respProductos)
        ? respProductos
        : [];

      if (productosData.length === 0) {
        alert("No hay productos disponibles para la venta.");
        setLoading(false);
        return;
      }

      setProductos(productosData);
      setTimeout(() => setModalOpen(true), 100);
    } catch {
      alert("Error al cargar productos.");
    } finally {
      setLoading(false);
    }
  };

  const handleRegistrarVenta = async (data: any) => {
    if (!usuarioActual) return;

    try {
      const ventaCompleta = { ...data, id_usuario: usuarioActual.id_usuario };
      const nuevaVenta = await crearVenta(ventaCompleta);
      setModalOpen(false);

      const ventasActualizadas = await obtenerVentas();
      setVentas(Array.isArray(ventasActualizadas) ? ventasActualizadas : []);
    } catch (error: any) {
      alert(`Error al registrar la venta: ${error.response?.data?.message || error.message}`);
    }
  };

  const verDetalles = async (venta: FacturaVenta) => {
    try {
      const detalles = await obtenerVentaPorId(venta.id_factura_venta);

      setVentaSeleccionada({
        ...venta,
        detalles: detalles.detalles.map((d: any) => ({
          ...d,
          producto: {
            id_producto: d.id_producto,
            nombre: d.nombre_producto,
            marca: d.marca,
            modelo: d.modelo,
          },
        })),
      });

      setModalDetalleOpen(true);
    } catch {
      alert("No se pudo cargar el detalle de la venta.");
    }
  };

  const filteredVentas = ventas.filter((venta) => {
    const search = searchTerm.toLowerCase();

    const matchesSearch =
      venta.usuario?.nombre?.toLowerCase().includes(search) ||
      venta.id_factura_venta.toString().includes(search);

    const matchesEstado = estadoFilter === "todos" || venta.estado === estadoFilter;

    const fechaVenta = new Date(venta.fecha);
    const desde = fechaDesde ? new Date(fechaDesde) : null;
    const hasta = fechaHasta ? new Date(fechaHasta) : null;

    const matchesFecha =
      (!desde || fechaVenta >= desde) && (!hasta || fechaVenta <= hasta);

    return matchesSearch && matchesEstado && matchesFecha;
  });

  const getEstadoBadge = (estado: string) => {
    switch (estado) {
      case "pagada":
        return <Badge className="bg-green-100 text-green-800 border-green-200">Pagada</Badge>;
      case "emitida":
        return <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200">Emitida</Badge>;
      default:
        return <Badge className="bg-gray-100 text-gray-800 border-gray-200">{estado}</Badge>;
    }
  };

  const formatFecha = (fecha: string) => {
    return new Date(fecha).toLocaleDateString("es-ES", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="flex-1 space-y-6 p-6 bg-gradient-dashboard min-h-screen">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Gestión de Ventas</h1>
          <p className="text-muted-foreground">
            Administra las facturas de ventas y sus detalles
          </p>
        </div>

        <Button
          className="bg-blue-600 hover:bg-blue-700"
          onClick={abrirModalNuevaVenta}
          disabled={loading || !usuarioActual}
        >
          <FileText className="w-4 h-4 mr-2" />
          {loading ? "Cargando..." : "Nueva Venta"}
        </Button>
      </div>

      {/* Modal registrar venta */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold">Registrar Nueva Venta</DialogTitle>
          </DialogHeader>

          {usuarioActual && productos.length > 0 ? (
            <FormVentas
              productos={productos}
              idUsuario={usuarioActual.id_usuario}
              onRegistrar={handleRegistrarVenta}
              onCerrar={() => setModalOpen(false)}
            />
          ) : (
            <div className="p-8 text-center text-gray-600">
              Cargando datos para registrar venta...
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* TABLA */}
      <Card className="shadow-card">
        <CardHeader>
          <CardTitle>Historial de Ventas</CardTitle>
          <CardDescription>Lista de facturas de ventas registradas</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>N°</TableHead>
                <TableHead>Cliente</TableHead>
                <TableHead>Usuario</TableHead>
                <TableHead>Fecha</TableHead>
                <TableHead>Total</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredVentas.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center text-gray-500 py-8">
                    No hay ventas registradas
                  </TableCell>
                </TableRow>
              ) : (
                filteredVentas.map((venta) => (
                  <TableRow key={venta.id_factura_venta} className="hover:bg-muted/50">
                    <TableCell>#{venta.id_factura_venta}</TableCell>
                    <TableCell>{venta.usuario?.nombre || "Cliente general"}</TableCell>
                    <TableCell>{usuarioActual?.nombre || "—"}</TableCell>
                    <TableCell>{formatFecha(venta.fecha)}</TableCell>
                    <TableCell>${venta.total?.toLocaleString()}</TableCell>
                    <TableCell>{getEstadoBadge(venta.estado)}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button variant="ghost" size="icon" onClick={() => verDetalles(venta)}>
                          <Eye className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="icon">
                          <Download className="w-4 h-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* {ventaSeleccionada && (
        <VerDetallesVenta
          venta={ventaSeleccionada}
          open={modalDetalleOpen}
          onClose={() => setModalDetalleOpen(false)}
        />
      )} */}
    </div>
  );
}

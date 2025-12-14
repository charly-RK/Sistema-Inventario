import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { ShoppingCart, FileText, Eye, Download, Search } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import FormCompras from "../components/compras/form-compras";
import VerDetalles from "../components/compras/ver-facturasCompras";

import { obtenerFacturas, obtenerDetalleFactura, crearCompra } from "@/services/compras";
import { getProveedores } from "@/services/proveedor";
import { obtenerProductos } from "@/services/productos";
import { getUsuarioActual } from "@/services/auth";

// Interfaces
interface Proveedor { 
  id_proveedor: number; 
  nombre: string; 
  ruc: string; 
  telefono: string; 
  correo: string; 
}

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
  precio_actual: number; 
  stock_actual: number; 
}

interface DetalleCompra { 
  id_detalle_compra?: number; 
  id_producto: number; 
  cantidad: number; 
  precio_unitario: number; 
  subtotal: number; 
  producto?: Producto; 
}

interface FacturaCompra { 
  id_factura_compra: number; 
  id_proveedor: number; 
  id_usuario: number; 
  fecha: string; 
  total: number; 
  estado: string; 
  proveedor?: Proveedor; 
  usuario?: Usuario; 
  detalles?: DetalleCompra[]; 
}

export default function Compras() {
  const [facturas, setFacturas] = useState<FacturaCompra[]>([]);
  const [proveedores, setProveedores] = useState<Proveedor[]>([]);
  const [productos, setProductos] = useState<Producto[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [estadoFilter, setEstadoFilter] = useState("todos");
  const [modalOpen, setModalOpen] = useState(false);
  const [modalDetalleOpen, setModalDetalleOpen] = useState(false);
  const [facturaSeleccionada, setFacturaSeleccionada] = useState<FacturaCompra | null>(null);
  const [loading, setLoading] = useState(false);
  const [usuarioActual, setUsuarioActual] = useState<Usuario | null>(null);
  const [errorUsuario, setErrorUsuario] = useState(false);
  const [fechaDesde, setFechaDesde] = useState("");
  const [fechaHasta, setFechaHasta] = useState("");

  useEffect(() => {
    try {
      const usuario = getUsuarioActual();
      if (!usuario) {
        setErrorUsuario(true);
        return;
      }
      setUsuarioActual(usuario);
      setErrorUsuario(false);
    } catch {
      setErrorUsuario(true);
    }
  }, []);

  useEffect(() => {
    const fetchFacturas = async () => {
      try {
        const data = await obtenerFacturas();
        setFacturas(Array.isArray(data) ? data : []);
      } catch {
        setFacturas([]);
      }
    };
    fetchFacturas();
  }, []);

  const abrirModalNuevaCompra = async () => {
    if (!usuarioActual) {
      return;
    }

    try {
      setLoading(true);
      let proveedoresData: Proveedor[] = [];
      try {
        const respProveedores = await getProveedores();
        if (respProveedores && respProveedores.proveedores && Array.isArray(respProveedores.proveedores)) {
          proveedoresData = respProveedores.proveedores;
        } else if (Array.isArray(respProveedores)) {
          proveedoresData = respProveedores;
        } else {
          proveedoresData = [];
        }
      } catch {
        proveedoresData = [];
      }

      let productosData: Producto[] = [];
      try {
        const respProductos = await obtenerProductos();
        if (respProductos && respProductos.productos && Array.isArray(respProductos.productos)) {
          productosData = respProductos.productos;
        } else if (Array.isArray(respProductos)) {
          productosData = respProductos;
        } else {
          productosData = [];
        }
      } catch {
        productosData = [];
      }

      if (proveedoresData.length === 0) {
        alert("No hay proveedores registrados. Por favor, registra proveedores primero.");
        setLoading(false);
        return;
      }
      if (productosData.length === 0) {
        alert("No hay productos registrados. Por favor, registra productos primero.");
        setLoading(false);
        return;
      }

      setProveedores(proveedoresData);
      setProductos(productosData);
      setTimeout(() => setModalOpen(true), 100);
    } catch {
      alert("No se pudieron cargar los proveedores o productos. Verifica la conexión con el servidor.");
    } finally {
      setLoading(false);
    }
  };

  const handleRegistrarCompra = async (data: any) => {
    if (!usuarioActual) {

      return;
    }
    try {
      const compraCompleta = { ...data, id_usuario: usuarioActual.id_usuario };
      const nuevaFactura = await crearCompra(compraCompleta);
      setModalOpen(false);
      
      const facturasActualizadas = await obtenerFacturas();
      setFacturas(Array.isArray(facturasActualizadas) ? facturasActualizadas : []);
    } catch (error: any) {
      alert(`Error al registrar la compra: ${error.response?.data?.message || error.message}`);
    }
  };

  const verDetalles = async (factura: FacturaCompra) => {
  try {
    const detalles = await obtenerDetalleFactura(factura.id_factura_compra);

    setFacturaSeleccionada({
      ...factura,
      detalles: detalles.map((d: any) => ({
        ...d,
        producto: {
          id_producto: d.id_producto,
          nombre: d.producto,
          marca: d.marca,
          modelo: d.modelo,
        },
      })),
    });

    setModalDetalleOpen(true);
  } catch (error) {
    console.error(error);
    alert("No se pudo cargar el detalle de la factura");
  }
};


  const filteredFacturas = facturas.filter((factura) => {
  const search = searchTerm.toLowerCase();

  const matchesSearch =
    factura.proveedor?.nombre?.toLowerCase().includes(search) ||
    factura.usuario?.nombre?.toLowerCase().includes(search) ||
    factura.id_factura_compra.toString().includes(search);

  const matchesEstado = estadoFilter === "todos" || factura.estado === estadoFilter;

  const fechaFactura = new Date(factura.fecha);
  const desde = fechaDesde ? new Date(fechaDesde) : null;
  const hasta = fechaHasta ? new Date(fechaHasta) : null;

  const matchesFecha =
    (!desde || fechaFactura >= desde) && (!hasta || fechaFactura <= hasta);

  return matchesSearch && matchesEstado && matchesFecha;
});

  const getEstadoBadge = (estado: string) => {
    switch (estado) {
      case "pagada":
        return <Badge className="bg-green-100 text-green-800 border-green-200">Pagada</Badge>;
      case "pendiente":
        return <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200">Pendiente</Badge>;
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
          <h1 className="text-3xl font-bold tracking-tight">Gestión de Compras</h1>
          <p className="text-muted-foreground">
            Administra las facturas de compra y proveedores
            {/* {usuarioActual && ` - Usuario: ${usuarioActual.nombre}`} */}
          </p>
        </div>

        <Button 
          className="bg-blue-600 hover:bg-blue-700" 
          onClick={abrirModalNuevaCompra}
          disabled={loading || !usuarioActual}
        >
          <ShoppingCart className="w-4 h-4 mr-2" />
          {loading ? "Cargando..." : "Nueva Compra"}
        </Button>
      </div>

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold">
              Registrar Nueva Compra
            </DialogTitle>
          </DialogHeader>

          {usuarioActual && proveedores.length > 0 && productos.length > 0 ? (
            <FormCompras
              proveedores={proveedores}
              productos={productos}
              idUsuario={usuarioActual.id_usuario}
              onRegistrar={handleRegistrarCompra}
              onCerrar={() => setModalOpen(false)}
            />
          ) : (
            <div className="p-8 text-center">
             
            </div>
          )}
        </DialogContent>
      </Dialog>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
          <CardContent className="p-4 flex justify-between items-center">
            <div>
              <p className="text-sm font-medium text-blue-600">Total Compras</p>
              <p className="text-2xl font-bold text-blue-900">{facturas.length}</p>
            </div>
            <ShoppingCart className="h-8 w-8 text-blue-400" />
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
          <CardContent className="p-4 flex justify-between items-center">
            <div>
              <p className="text-sm font-medium text-green-600">Pagadas</p>
              <p className="text-2xl font-bold text-green-900">
                {facturas.filter((f) => f.estado === "pagada").length}
              </p>
            </div>
            <Badge className="bg-green-500">Pagada</Badge>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-yellow-50 to-yellow-100 border-yellow-200">
          <CardContent className="p-4 flex justify-between items-center">
            <div>
              <p className="text-sm font-medium text-yellow-600">Pendientes</p>
              <p className="text-2xl font-bold text-yellow-900">
                {facturas.filter((f) => f.estado === "pendiente").length}
              </p>
            </div>
            <Badge className="bg-yellow-500">Pendiente</Badge>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
  <CardContent className="p-4 flex justify-between items-center">
    <div>
      <p className="text-sm font-medium text-purple-600">Monto Total</p>
      <p className="text-2xl font-bold text-purple-900">
        $
        {facturas
          .reduce((sum, f) => sum + (parseFloat(f.total as any) || 0), 0)
          .toLocaleString("es-ES", { minimumFractionDigits: 2 })}
      </p>
    </div>
    <FileText className="h-8 w-8 text-purple-400" />
  </CardContent>
</Card>

      </div>

      <Card>
  <CardHeader>
    <CardTitle>Filtros y Búsqueda</CardTitle>
  </CardHeader>
  <CardContent>
    <div className="flex flex-col md:flex-row gap-4">
      <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
        <Input
          id="buscar-factura"
          placeholder="Buscar por proveedor, usuario o número de factura..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10"
        />
      </div>

      <Select value={estadoFilter} onValueChange={setEstadoFilter}>
        <SelectTrigger className="w-full md:w-48">
          <SelectValue placeholder="Estado" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="todos">Todos</SelectItem>
          <SelectItem value="pagada">Pagadas</SelectItem>
          <SelectItem value="pendiente">Pendientes</SelectItem>
        </SelectContent>
      </Select>
    </div>

    {/* 🔹 NUEVO BLOQUE DE FILTRO POR FECHA */}
    <div className="flex flex-col md:flex-row gap-4 mt-4">
      <div className="flex-1">
        <label htmlFor="fecha-desde" className="text-sm text-gray-600">Desde:</label>
        <Input
          id="fecha-desde"
          type="date"
          value={fechaDesde}
          onChange={(e) => setFechaDesde(e.target.value)}
        />
      </div>
      <div className="flex-1">
        <label htmlFor="fecha-hasta" className="text-sm text-gray-600">Hasta:</label>
        <Input
          id="fecha-hasta"
          type="date"
          value={fechaHasta}
          onChange={(e) => setFechaHasta(e.target.value)}
        />
      </div>
    </div>
  </CardContent>
</Card>


      <Card className="shadow-card">
        <CardHeader>
          <CardTitle>Historial de Compras</CardTitle>
          <CardDescription>Lista de facturas registradas</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>N°</TableHead>
                <TableHead>Proveedor</TableHead>
                <TableHead>Usuario</TableHead>
                <TableHead>Fecha</TableHead>
                <TableHead>Total</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredFacturas.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center text-gray-500 py-8">
                    No hay facturas registradas
                  </TableCell>
                </TableRow>
              ) : (
                filteredFacturas.map((factura) => (
                  <TableRow key={factura.id_factura_compra} className="hover:bg-muted/50">
                    <TableCell>#{factura.id_factura_compra}</TableCell>
                    <TableCell>{factura.proveedor?.nombre || "—"}</TableCell>
                    <TableCell>{factura.usuario?.nombre || "—"}</TableCell>
                    <TableCell>{formatFecha(factura.fecha)}</TableCell>
                    <TableCell>${factura.total?.toLocaleString()}</TableCell>
                    <TableCell>{getEstadoBadge(factura.estado)}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button variant="ghost" size="icon" onClick={() => verDetalles(factura)}>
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

      {facturaSeleccionada && (
        <VerDetalles 
          factura={facturaSeleccionada} 
          open={modalDetalleOpen} 
          onClose={() => setModalDetalleOpen(false)} 
        />
      )}
    </div>
  );
}

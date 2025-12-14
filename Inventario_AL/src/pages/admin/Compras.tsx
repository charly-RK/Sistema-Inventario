import { useEffect, useState, ChangeEvent } from "react";
import { Button } from "@/components/ui/button";
import { ShoppingCart, FileText, Eye, Search, TrendingUp } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import FormCompras from "../../components/compras/form-compras";
import VerDetalles from "../../components/compras/ver-facturasCompras";

import {
  obtenerFacturas,
  obtenerDetalleFactura,
  crearCompra,
  obtenerEstadisticasCompras,
  type FacturaCompra,
  type DetalleFacturaCompleto,
  type EstadisticasCompras,
  type ApiResponse,
  validarCompra,
  type Compra
} from "@/services/compras";
import { getProveedores } from "@/services/proveedor";
import { obtenerProductos } from "@/services/productos";
import { getUsuarioActual } from "@/services/auth";

// Interfaces locales para este componente
interface Usuario {
  id_usuario: number;
  nombre: string;
  correo: string;
}

// Interfaces para FormCompras
interface ProveedorForm {
  id_proveedor: number;
  nombre: string;
  ruc: string;
  telefono: string;
  correo: string;
  estado: boolean;
  direccion?: string;
  tipo_proveedor?: string;
}

interface ProductoForm {
  id_producto: number;
  nombre: string;
  marca: string;
  modelo: string;
  precio: number;
  precio_actual: number;
  cantidad_disponible: number;
  stock_actual: number;
  descripcion?: string;
  foto_url?: string;
  stock_minimo?: number;
}

export default function Compras() {
  const [facturas, setFacturas] = useState<FacturaCompra[]>([]);
  const [proveedores, setProveedores] = useState<ProveedorForm[]>([]);
  const [productos, setProductos] = useState<ProductoForm[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [estadoFilter, setEstadoFilter] = useState("todos");
  const [proveedorFilter, setProveedorFilter] = useState("todos");
  const [modalOpen, setModalOpen] = useState(false);
  const [modalDetalleOpen, setModalDetalleOpen] = useState(false);
  const [facturaSeleccionada, setFacturaSeleccionada] = useState<DetalleFacturaCompleto | null>(null);
  const [loading, setLoading] = useState(false);
  const [usuarioActual, setUsuarioActual] = useState<Usuario | null>(null);
  const [errorUsuario, setErrorUsuario] = useState(false);
  const [fechaDesde, setFechaDesde] = useState("");
  const [fechaHasta, setFechaHasta] = useState("");
  const [estadisticas, setEstadisticas] = useState<EstadisticasCompras | null>(null);
  const [activeTab, setActiveTab] = useState("listado");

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
    cargarFacturas();
    cargarEstadisticas();
  }, []);

  const cargarFacturas = async () => {
    try {
      const response: ApiResponse<FacturaCompra[]> = await obtenerFacturas();
      if (response.success) {
        setFacturas(response.data || []);
      } else {
        setFacturas([]);
      }
    } catch {
      setFacturas([]);
    }
  };

  const cargarEstadisticas = async () => {
    try {
      const response: ApiResponse<EstadisticasCompras> = await obtenerEstadisticasCompras();
      if (response.success) {
        setEstadisticas(response.data);
      }
    } catch (error) {
      console.error("Error cargando estadísticas:", error);
    }
  };

  const abrirModalNuevaCompra = async () => {
    if (!usuarioActual) {
      alert("No se pudo identificar al usuario. Por favor, inicie sesión nuevamente.");
      return;
    }

    try {
      setLoading(true);

      // Cargar proveedores y convertirlos al formato de FormCompras
      let proveedoresData: ProveedorForm[] = [];
      try {
        const respProveedores = await getProveedores();

        // Manejar diferentes formatos de respuesta
        let proveedoresRaw: any[] = [];
        if (Array.isArray(respProveedores)) {
          proveedoresRaw = respProveedores;
        } else if (respProveedores && typeof respProveedores === 'object') {
          if (Array.isArray(respProveedores.proveedores)) {
            proveedoresRaw = respProveedores.proveedores;
          } else if (Array.isArray(respProveedores.data)) {
            proveedoresRaw = respProveedores.data;
          } else if (Array.isArray((respProveedores as any).proveedores)) {
            proveedoresRaw = (respProveedores as any).proveedores;
          }
        }

        // Convertir al formato que requiere FormCompras
        proveedoresData = proveedoresRaw.map((proveedor: any) => ({
          id_proveedor: proveedor.id_proveedor,
          nombre: proveedor.nombre,
          ruc: proveedor.ruc,
          telefono: proveedor.telefono || '',
          correo: proveedor.correo || '',
          estado: proveedor.estado !== undefined ? proveedor.estado : true,
          direccion: proveedor.direccion,
          tipo_proveedor: proveedor.tipo_proveedor
        }));

      } catch (error) {
        console.error("Error cargando proveedores:", error);
        proveedoresData = [];
      }

      // Cargar productos y convertirlos al formato de FormCompras
      let productosData: ProductoForm[] = [];
      try {
        const respProductos = await obtenerProductos();

        // Manejar diferentes formatos de respuesta
        let productosRaw: any[] = [];
        if (Array.isArray(respProductos)) {
          productosRaw = respProductos;
        } else if (respProductos && typeof respProductos === 'object') {
          if (Array.isArray(respProductos.productos)) {
            productosRaw = respProductos.productos;
          } else if (Array.isArray(respProductos.data)) {
            productosRaw = respProductos.data;
          } else if (Array.isArray((respProductos as any).productos)) {
            productosRaw = (respProductos as any).productos;
          }
        }

        // Convertir al formato que requiere FormCompras
        productosData = productosRaw.map((producto: any) => ({
          id_producto: producto.id_producto,
          nombre: producto.nombre,
          marca: producto.marca,
          modelo: producto.modelo,
          precio: producto.precio,
          precio_actual: producto.precio, // Usar precio como precio_actual
          cantidad_disponible: producto.cantidad_disponible,
          stock_actual: producto.cantidad_disponible, // Usar cantidad_disponible como stock_actual
          descripcion: producto.descripcion,
          foto_url: producto.foto_url,
          stock_minimo: producto.stock_minimo || 10
        }));
      } catch (error) {
        console.error("Error cargando productos:", error);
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
    } catch (error) {
      console.error("Error cargando datos:", error);
      alert("No se pudieron cargar los proveedores o productos. Verifica la conexión con el servidor.");
    } finally {
      setLoading(false);
    }
  };

  const handleRegistrarCompra = async (data: Compra) => {
    if (!usuarioActual) {
      alert("No se pudo identificar al usuario.");
      return;
    }

    try {
      // Validar la compra antes de enviar
      const validacion = validarCompra(data);
      if (!validacion.esValida) {
        alert(`Errores de validación:\n${validacion.errores.join('\n')}`);
        return;
      }

      const compraCompleta: Compra = {
        ...data,
        id_usuario: usuarioActual.id_usuario
      };

      const response: ApiResponse<{ id_factura_compra: number; total: number; id_bodega_destino?: number }> =
        await crearCompra(compraCompleta);

      if (response.success) {
        setModalOpen(false);
        await cargarFacturas();
        await cargarEstadisticas();
        alert(`Compra registrada exitosamente. Factura #${response.data.id_factura_compra}`);
      } else {
        alert("Error al registrar la compra: " + response.message);
      }
    } catch (error: any) {
      alert(`Error al registrar la compra: ${error.message}`);
    }
  };

  const verDetalles = async (factura: FacturaCompra) => {
    try {
      const response: ApiResponse<DetalleFacturaCompleto> =
        await obtenerDetalleFactura(factura.id_factura_compra);

      if (response.success) {
        setFacturaSeleccionada(response.data);
        setModalDetalleOpen(true);
      } else {
        alert("No se pudo cargar el detalle de la factura");
      }
    } catch (error: any) {
      console.error(error);
      alert(`No se pudo cargar el detalle de la factura: ${error.message}`);
    }
  };

  const filteredFacturas = facturas.filter((factura) => {
    const search = searchTerm.toLowerCase();

    const matchesSearch =
      factura.proveedor?.nombre?.toLowerCase().includes(search) ||
      factura.usuario?.nombre?.toLowerCase().includes(search) ||
      factura.id_factura_compra.toString().includes(search) ||
      factura.numero_factura?.toLowerCase().includes(search);

    const matchesEstado = estadoFilter === "todos" || factura.estado === estadoFilter;

    const matchesProveedor = proveedorFilter === "todos" ||
      factura.id_proveedor.toString() === proveedorFilter;

    const fechaFactura = new Date(factura.fecha);
    const desde = fechaDesde ? new Date(fechaDesde) : null;
    const hasta = fechaHasta ? new Date(fechaHasta) : null;

    const matchesFecha =
      (!desde || fechaFactura >= desde) && (!hasta || fechaFactura <= hasta);

    return matchesSearch && matchesEstado && matchesProveedor && matchesFecha;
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

  const formatCurrency = (amount: number | string) => {
    const val = Number(amount) || 0;
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2
    }).format(val);
  };

  return (
    <div className="flex-1 space-y-6 p-6 bg-gradient-dashboard min-h-screen">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Gestión de Compras</h1>
          <p className="text-muted-foreground">
            Administra las facturas de compra y proveedores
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

      {/* Tabs para navegación */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-2 lg:grid-cols-4">
          <TabsTrigger value="listado">Listado de Compras</TabsTrigger>
          <TabsTrigger value="estadisticas">Estadísticas</TabsTrigger>
        </TabsList>

        <TabsContent value="listado" className="space-y-6">
          {/* Tarjetas de resumen */}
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
                    {formatCurrency(
                      facturas.reduce((sum, f) => sum + (Number(f.total) || 0), 0)
                    )}
                  </p>
                </div>
                <FileText className="h-8 w-8 text-purple-400" />
              </CardContent>
            </Card>
          </div>

          {/* Filtros */}
          <Card>
            <CardHeader>
              <CardTitle>Filtros y Búsqueda</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col md:flex-row gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    id="buscar-facturas"
                    placeholder="Buscar por proveedor, usuario, número de factura..."
                    value={searchTerm}
                    onChange={(e: ChangeEvent<HTMLInputElement>) => setSearchTerm(e.target.value)}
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

                <Select value={proveedorFilter} onValueChange={setProveedorFilter}>
                  <SelectTrigger className="w-full md:w-48">
                    <SelectValue placeholder="Proveedor" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="todos">Todos los proveedores</SelectItem>
                    {proveedores.map((proveedor) => (
                      <SelectItem key={proveedor.id_proveedor} value={proveedor.id_proveedor.toString()}>
                        {proveedor.nombre}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex flex-col md:flex-row gap-4 mt-4">
                <div className="flex-1">
                  <label htmlFor="fecha-desde" className="text-sm text-gray-600">Desde:</label>
                  <Input
                    id="fecha-desde"
                    type="date"
                    value={fechaDesde}
                    onChange={(e: ChangeEvent<HTMLInputElement>) => setFechaDesde(e.target.value)}
                  />
                </div>
                <div className="flex-1">
                  <label htmlFor="fecha-hasta" className="text-sm text-gray-600">Hasta:</label>
                  <Input
                    id="fecha-hasta"
                    type="date"
                    value={fechaHasta}
                    onChange={(e: ChangeEvent<HTMLInputElement>) => setFechaHasta(e.target.value)}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Tabla de compras */}
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle>Historial de Compras</CardTitle>
              <CardDescription>
                {filteredFacturas.length} facturas encontradas
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>N° Factura</TableHead>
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
                        No hay facturas que coincidan con los filtros
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredFacturas.map((factura) => (
                      <TableRow key={factura.id_factura_compra} className="hover:bg-muted/50">
                        <TableCell className="font-medium">
                          #{factura.id_factura_compra}
                          {factura.numero_factura && (
                            <div className="text-xs text-gray-500">{factura.numero_factura}</div>
                          )}
                        </TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium">{factura.proveedor.nombre}</div>
                            <div className="text-xs text-gray-500">{factura.proveedor.ruc}</div>
                          </div>
                        </TableCell>
                        <TableCell>{factura.usuario.nombre}</TableCell>
                        <TableCell>{formatFecha(factura.fecha)}</TableCell>
                        <TableCell className="font-semibold">
                          {formatCurrency(factura.total)}
                        </TableCell>
                        <TableCell>{getEstadoBadge(factura.estado)}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => verDetalles(factura)}
                              title="Ver detalles"
                            >
                              <Eye className="w-4 h-4" />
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
        </TabsContent>

        <TabsContent value="estadisticas" className="space-y-6">
          {/* Estadísticas */}
          {estadisticas ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Mes Actual</CardTitle>
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {formatCurrency(estadisticas.total_mes_actual || 0)}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {estadisticas.cantidad_compras_mes || 0} compras este mes
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Proveedores Principales</CardTitle>
                  <ShoppingCart className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {estadisticas.proveedores_principales?.slice(0, 3).map((proveedor, index) => (
                      <div key={proveedor.id_proveedor} className="flex justify-between items-center">
                        <span className="text-sm">{proveedor.nombre}</span>
                        <span className="text-sm font-medium">
                          {formatCurrency(proveedor.total_compras)}
                        </span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Productos Más Comprados</CardTitle>
                  <FileText className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {estadisticas.productos_mas_comprados?.slice(0, 3).map((producto) => (
                      <div key={producto.id_producto} className="flex justify-between items-center">
                        <span className="text-sm truncate">{producto.nombre}</span>
                        <span className="text-sm font-medium">{producto.cantidad_comprada}u</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          ) : (
            <Card>
              <CardContent className="p-8 text-center">
                <p className="text-gray-500">Cargando estadísticas...</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>

      {/* Modal Nueva Compra */}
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
              <p className="text-gray-500">Cargando datos...</p>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Modal Detalles */}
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
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { FileText, Eye, Download, Search, ShoppingCart, User } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

import FormVentas from "@/components/ventas/form-ventas";
import VerFacturaVenta from "@/components/ventas/ver-facturaVenta";

import { ventasService, type VentaListada, type ClienteInfo } from "@/services/ventas";
import { obtenerProductos } from "@/services/productos";
import { getUsuarioActual } from "@/services/auth";
import ToastService from "@/services/toast";

interface Usuario {
  id_usuario: number;
  nombre: string;
  correo: string;
}

export default function Ventas() {
  const [ventas, setVentas] = useState<VentaListada[]>([]);
  const [productos, setProductos] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [estadoFilter, setEstadoFilter] = useState("todos");
  const [modalOpen, setModalOpen] = useState(false);
  const [modalDetalleOpen, setModalDetalleOpen] = useState(false);
  const [ventaSeleccionada, setVentaSeleccionada] = useState<VentaListada | null>(null);
  const [loading, setLoading] = useState(false);
  const [usuarioActual, setUsuarioActual] = useState<Usuario | null>(null);
  const [fechaDesde, setFechaDesde] = useState("");
  const [fechaHasta, setFechaHasta] = useState("");

  useEffect(() => {
    const usuario = getUsuarioActual();
    if (usuario) {
      setUsuarioActual(usuario);
    } else {
      ToastService.error("No se pudo obtener el usuario. Por favor, inicie sesión nuevamente.");
    }
  }, []);

  useEffect(() => {
    cargarVentas();
  }, []);

  const cargarVentas = async () => {
    try {
      const response = await ventasService.obtenerVentas();
      if (response.success && response.data) {
        // Validar que todos los totales sean números válidos
        const ventasValidadas = (response.data || []).map(venta => {
          let total = venta.total;
          
          // Si total es null, undefined, NaN o no es un número, calcularlo desde los detalles si existen
          if (total === null || total === undefined || isNaN(total) || typeof total !== 'number') {
            if (venta.detalles && Array.isArray(venta.detalles) && venta.detalles.length > 0) {
              // Calcular total sumando los subtotales de los detalles
              total = venta.detalles.reduce((sum: number, detalle: any) => {
                const subtotal = (detalle.cantidad || 0) * (detalle.precio_unitario || 0);
                return sum + subtotal;
              }, 0);
            } else {
              total = 0;
            }
          }
          
          return {
            ...venta,
            total: total
          };
        });
        setVentas(ventasValidadas);
      } else {
        setVentas([]);
      }
    } catch (error) {
      console.error('Error cargando ventas:', error);
      ToastService.error("Error al cargar las ventas");
      setVentas([]);
    }
  };

  const abrirModalNuevaVenta = async () => {
    if (!usuarioActual) {
      ToastService.error("No se pudo identificar al usuario. Inicie sesión nuevamente.");
      return;
    }
    
    try {
      setLoading(true);
      const respProductos = await obtenerProductos();
      
      let productosData: any[] = [];
      
      if (Array.isArray(respProductos?.productos)) {
        productosData = respProductos.productos;
      } else if (Array.isArray(respProductos)) {
        productosData = respProductos;
      } else {
        productosData = []; 
      }

      if (productosData.length === 0) {
        ToastService.error("No hay productos disponibles para la venta.");
        setLoading(false);
        return;
      }

      setProductos(productosData);
      setTimeout(() => setModalOpen(true), 100);
    } catch {
      ToastService.error("Error al cargar productos.");
    } finally {
      setLoading(false);
    }
  };

  const handleRegistrarVenta = async (ventaData: any) => {
    if (!usuarioActual) {
      ToastService.error("No se pudo identificar al usuario.");
      return;
    }

    try {
      // Validar datos mínimos
      if (!ventaData.clienteData || !ventaData.detalles || ventaData.detalles.length === 0) {
        ToastService.error("Datos incompletos para registrar la venta.");
        return;
      }

      // Calcular subtotal, impuestos y total
      const subtotal = ventaData.detalles.reduce((sum: number, detalle: any) => {
        return sum + (detalle.cantidad * detalle.precio_unitario);
      }, 0);
      
      const impuestos = subtotal * 0.12; // 12% de IVA
      const descuentos = 0; // Si aplicas descuentos, calcúlalos aquí
      const total = subtotal + impuestos - descuentos;

      // Adaptar los datos al formato que espera el servicio
      const ventaAdaptada = {
        clienteData: {
          cedula_ruc: ventaData.clienteData.cedula_ruc || "",
          nombres: ventaData.clienteData.nombres || "",
          apellidos: ventaData.clienteData.apellidos || "",
          telefono: ventaData.clienteData.telefono || "",
          correo: ventaData.clienteData.correo || "",
          direccion: ventaData.clienteData.direccion || "",
          tipo_cliente: ventaData.clienteData.tipo_cliente || "persona",
          id_usuario: ventaData.clienteData.id_usuario || null
        },
        id_usuario_vendedor: usuarioActual.id_usuario, 
        detalles: ventaData.detalles.map((detalle: any) => ({
          id_producto: detalle.id_producto,
          cantidad: detalle.cantidad,
          precio_unitario: detalle.precio_unitario || detalle.precio || 0,
          id_bodega: detalle.id_bodega || 1
        })),
        metodo_pago: ventaData.metodo_pago || "efectivo",
        observaciones: ventaData.observaciones || "",
        subtotal: subtotal,
        impuestos: impuestos,
        descuentos: descuentos,
        total: total,
        credito: ventaData.metodo_pago === "credito" ? {
          numero_cuotas: ventaData.credito?.numero_cuotas || 1,
          fecha_vencimiento: ventaData.credito?.fecha_vencimiento || new Date().toISOString().split('T')[0]
        } : null
      };

      console.log("Datos enviados para venta:", ventaAdaptada); 

      const response = await ventasService.crearVenta(ventaAdaptada);
      
      if (response.success) {
        ToastService.success("Venta registrada exitosamente");
        setModalOpen(false);
        await cargarVentas();
      } else {
        ToastService.error(response.error || response.message || 'Error al registrar la venta');
      }
    } catch (error: any) {
      console.error('Error registrando venta:', error);
      ToastService.error(error.message || 'Error al registrar la venta');
    }
  };

  const verDetalles = async (venta: VentaListada) => {
    try {
      const response = await ventasService.obtenerDetalleVenta(venta.id_factura_venta);
      if (response.success && response.data) {
        setVentaSeleccionada({
          ...venta,
          ...response.data
        });
        setModalDetalleOpen(true);
      } else {
        ToastService.error("No se pudo cargar el detalle de la venta.");
      }
    } catch (error: any) {
      console.error('Error cargando detalle:', error);
      ToastService.error(error.message || "No se pudo cargar el detalle de la venta.");
    }
  };

  const filteredVentas = ventas.filter((venta) => {
    const search = searchTerm.toLowerCase();

    const matchesSearch =
      venta.cliente?.nombres?.toLowerCase().includes(search) ||
      venta.cliente?.apellidos?.toLowerCase().includes(search) ||
      venta.cliente?.cedula_ruc?.toLowerCase().includes(search) ||
      venta.numero_factura?.toLowerCase().includes(search) ||
      venta.id_factura_venta.toString().includes(search);

    const matchesEstado = estadoFilter === "todos" || venta.estado === estadoFilter;

    const fechaVenta = new Date(venta.fecha_emision);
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
      case "anulada":
        return <Badge className="bg-red-100 text-red-800 border-red-200">Anulada</Badge>;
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

  const getNombreCliente = (venta: VentaListada) => {
    if (venta.cliente) {
      return `${venta.cliente.nombres} ${venta.cliente.apellidos || ''}`.trim();
    }
    return "Cliente general";
  };

  // Función mejorada para formatear moneda
  const formatCurrency = (amount: number | null | undefined) => {
    const value = (amount === null || amount === undefined || isNaN(Number(amount)) || typeof amount !== 'number') 
      ? 0 
      : Number(amount);
    
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(value);
  };

  // Calcular monto total de todas las ventas - CORREGIDO
  const calcularTotalGeneral = () => {
    return ventas.reduce((sum, venta) => {
      const totalVenta = venta.total;
      
      // Validación más robusta
      if (totalVenta === null || totalVenta === undefined) {
        return sum;
      }
      
      const totalNumero = Number(totalVenta);
      if (isNaN(totalNumero) || typeof totalNumero !== 'number') {
        return sum;
      }
      
      return sum + totalNumero;
    }, 0);
  };

  return (
    <div className="flex-1 space-y-6 p-6 bg-gradient-dashboard min-h-screen">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Gestión de Ventas</h1>
          <p className="text-muted-foreground">Administra las facturas de ventas y sus detalles</p>
        </div>

        <Button
          className="bg-blue-600 hover:bg-blue-700"
          onClick={abrirModalNuevaVenta}
          disabled={loading || !usuarioActual}
        >
          <ShoppingCart className="w-4 h-4 mr-2" />
          {loading ? "Cargando..." : "Nueva Venta"}
        </Button>
      </div>

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold">Registrar Nueva Venta</DialogTitle>
          </DialogHeader>

          {usuarioActual && productos.length > 0 ? (
            <FormVentas
              productos={productos}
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

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
          <CardContent className="p-4 flex justify-between items-center">
            <div>
              <p className="text-sm font-medium text-blue-600">Total Ventas</p>
              <p className="text-2xl font-bold text-blue-900">{ventas.length}</p>
            </div>
            <ShoppingCart className="h-8 w-8 text-blue-400" />
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
          <CardContent className="p-4 flex justify-between items-center">
            <div>
              <p className="text-sm font-medium text-green-600">Pagadas</p>
              <p className="text-2xl font-bold text-green-900">
                {ventas.filter((v) => v.estado === "pagada").length}
              </p>
            </div>
            <Badge className="bg-green-500">Pagada</Badge>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-yellow-50 to-yellow-100 border-yellow-200">
          <CardContent className="p-4 flex justify-between items-center">
            <div>
              <p className="text-sm font-medium text-yellow-600">Emitidas</p>
              <p className="text-2xl font-bold text-yellow-900">
                {ventas.filter((v) => v.estado === "emitida").length}
              </p>
            </div>
            <Badge className="bg-yellow-500">Emitida</Badge>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
          <CardContent className="p-4 flex justify-between items-center">
            <div>
              <p className="text-sm font-medium text-purple-600">Monto Total</p>
              <p className="text-2xl font-bold text-purple-900">
                {/* DEBUG: Ver valor calculado */}
                {formatCurrency(calcularTotalGeneral())}
              </p>
              {/* Opcional: Para debug */}
              <p className="text-xs text-purple-600 mt-1">
                {ventas.length} ventas • Prom: {formatCurrency(calcularTotalGeneral() / (ventas.length || 1))}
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
                id="buscar-venta"
                placeholder="Buscar por cliente, cédula o número de factura..."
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
                <SelectItem value="emitida">Emitidas</SelectItem>
                <SelectItem value="anulada">Anuladas</SelectItem>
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
          <CardTitle>Historial de Ventas</CardTitle>
          <p className="text-sm text-gray-600">
            {filteredVentas.length} ventas encontradas • Total: {formatCurrency(filteredVentas.reduce((sum, v) => sum + (Number(v.total) || 0), 0))}
          </p>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>N° Factura</TableHead>
                <TableHead>Cliente</TableHead>
                <TableHead>Cédula/RUC</TableHead>
                <TableHead>Fecha</TableHead>
                <TableHead>Total</TableHead>
                <TableHead>Método Pago</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredVentas.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center text-gray-500 py-8">
                    No hay ventas registradas
                  </TableCell>
                </TableRow>
              ) : (
                filteredVentas.map((venta) => {
                  // Asegurar que el total sea un número válido
                  const totalVenta = Number(venta.total) || 0;
                  
                  return (
                    <TableRow key={venta.id_factura_venta} className="hover:bg-muted/50">
                      <TableCell className="font-medium">{venta.numero_factura || `#${venta.id_factura_venta}`}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {getNombreCliente(venta)}
                          {venta.cliente?.es_empleado && (
                            <Badge variant="outline" className="text-xs bg-blue-50 text-blue-700">
                              <User className="w-3 h-3 mr-1" />
                              {venta.cliente.rol}
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>{venta.cliente?.cedula_ruc || "—"}</TableCell>
                      <TableCell>{formatFecha(venta.fecha_emision)}</TableCell>
                      <TableCell className="font-semibold text-green-600">
                        {formatCurrency(totalVenta)}
                        {totalVenta === 0 && (
                          <span className="text-xs text-yellow-600 block">(Sin total)</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="capitalize">
                          {venta.metodo_pago || "efectivo"}
                        </Badge>
                      </TableCell>
                      <TableCell>{getEstadoBadge(venta.estado)}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            onClick={() => verDetalles(venta)} 
                            title="Ver detalles"
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {ventaSeleccionada && (
        <VerFacturaVenta 
          factura={ventaSeleccionada} 
          open={modalDetalleOpen} 
          onClose={() => setModalDetalleOpen(false)} 
        />
      )}
    </div>
  );
}
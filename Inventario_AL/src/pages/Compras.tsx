import { useEffect, useState, ChangeEvent } from "react";
import { Button } from "@/components/ui/button";
import { Plus, Edit, Trash2, Save, X, Search, FileText, ShoppingCart, Download, Eye } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

// Interfaces
interface Proveedor {
  id_proveedor: number;
  nombre: string;
  ruc: string;
  telefono: string;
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

  const [nuevaCompra, setNuevaCompra] = useState({
    id_proveedor: 0,
    detalles: [] as DetalleCompra[]
  });

  useEffect(() => {
    const proveedoresPrueba: Proveedor[] = [
      { id_proveedor: 1, nombre: "TecnoImport S.A.", ruc: "2010009991001", telefono: "0991234567", correo: "contacto@tecnoimport.com" },
      { id_proveedor: 2, nombre: "ElectroParts", ruc: "2010008882001", telefono: "0987654321", correo: "ventas@electroparts.com" },
      { id_proveedor: 3, nombre: "Componentes Nacionales", ruc: "1790007773001", telefono: "0971234567", correo: "info@componentesnac.com" }
    ];

    const productosPrueba: Producto[] = [
      { id_producto: 1, nombre: "Laptop Dell XPS 13", marca: "Dell", modelo: "XPS 13", precio_actual: 1200, stock_actual: 15 },
      { id_producto: 2, nombre: "Mouse Inalámbrico", marca: "Logitech", modelo: "MX Master 3", precio_actual: 99, stock_actual: 50 },
      { id_producto: 3, nombre: "Teclado Mecánico", marca: "Corsair", modelo: "K95 RGB", precio_actual: 199, stock_actual: 25 },
      { id_producto: 4, nombre: "Monitor 27\" 4K", marca: "Samsung", modelo: "U28R550", precio_actual: 350, stock_actual: 30 }
    ];

    const facturasPrueba: FacturaCompra[] = [
      {
        id_factura_compra: 1,
        id_proveedor: 1,
        id_usuario: 1,
        fecha: "2024-01-15T10:30:00",
        total: 3589.50,
        estado: "pagada",
        proveedor: proveedoresPrueba[0],
        detalles: [
          { id_detalle_compra: 1, id_producto: 1, cantidad: 2, precio_unitario: 1199.99, subtotal: 2399.98, producto: productosPrueba[0] },
          { id_detalle_compra: 2, id_producto: 2, cantidad: 3, precio_unitario: 89.99, subtotal: 269.97, producto: productosPrueba[1] },
          { id_detalle_compra: 3, id_producto: 3, cantidad: 2, precio_unitario: 189.99, subtotal: 379.98, producto: productosPrueba[2] }
        ]
      },
      {
        id_factura_compra: 2,
        id_proveedor: 2,
        id_usuario: 1,
        fecha: "2024-01-10T14:20:00",
        total: 1750.00,
        estado: "pendiente",
        proveedor: proveedoresPrueba[1],
        detalles: [
          { id_detalle_compra: 4, id_producto: 4, cantidad: 5, precio_unitario: 350.00, subtotal: 1750.00, producto: productosPrueba[3] }
        ]
      }
    ];

    setProveedores(proveedoresPrueba);
    setProductos(productosPrueba);
    setFacturas(facturasPrueba);
  }, []);

  const filteredFacturas = facturas.filter(factura => {
    const matchesSearch = 
      factura.proveedor?.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
      factura.id_factura_compra.toString().includes(searchTerm);
    
    const matchesEstado = estadoFilter === "todos" || factura.estado === estadoFilter;
    
    return matchesSearch && matchesEstado;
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
    return new Date(fecha).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const agregarProducto = () => {
    setNuevaCompra(prev => ({
      ...prev,
      detalles: [
        ...prev.detalles,
        { id_producto: 0, cantidad: 1, precio_unitario: 0, subtotal: 0 }
      ]
    }));
  };

  const actualizarDetalle = (index: number, campo: string, valor: any) => {
    setNuevaCompra(prev => {
      const nuevosDetalles = [...prev.detalles];
      nuevosDetalles[index] = {
        ...nuevosDetalles[index],
        [campo]: valor
      };

      if (campo === 'cantidad' || campo === 'precio_unitario') {
        nuevosDetalles[index].subtotal = 
          nuevosDetalles[index].cantidad * nuevosDetalles[index].precio_unitario;
      }

      return { ...prev, detalles: nuevosDetalles };
    });
  };

  const eliminarDetalle = (index: number) => {
    setNuevaCompra(prev => ({
      ...prev,
      detalles: prev.detalles.filter((_, i) => i !== index)
    }));
  };

  const calcularTotal = () => {
    return nuevaCompra.detalles.reduce((total, detalle) => total + detalle.subtotal, 0);
  };

  const handleCrearCompra = () => {
    if (nuevaCompra.id_proveedor === 0 || nuevaCompra.detalles.length === 0) {
      alert("Selecciona un proveedor y agrega al menos un producto");
      return;
    }

    console.log("Enviando compra:", {
      id_proveedor: nuevaCompra.id_proveedor,
      detalles: nuevaCompra.detalles
    });

    setNuevaCompra({ id_proveedor: 0, detalles: [] });
    setModalOpen(false);
    alert("Compra registrada exitosamente");
  };

  const verDetalles = (factura: FacturaCompra) => {
    setFacturaSeleccionada(factura);
    setModalDetalleOpen(true);
  };

  return (
    <div className="p-6 space-y-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Gestión de Compras</h1>
          <p className="text-gray-600">Administra las facturas de compra y proveedores</p>
        </div>
        
        <Dialog open={modalOpen} onOpenChange={setModalOpen}>
          <DialogTrigger asChild>
            <Button className="bg-blue-600 hover:bg-blue-700">
              <ShoppingCart className="w-4 h-4 mr-2" />
              Nueva Compra
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold">Registrar Nueva Compra</DialogTitle>
            </DialogHeader>
            
            <div className="space-y-6">
              {/* Selección de Proveedor */}
              <Card>
                <CardHeader>
                  <CardTitle>Información del Proveedor</CardTitle>
                </CardHeader>
                <CardContent>
                  <Select 
                    value={nuevaCompra.id_proveedor.toString()} 
                    onValueChange={(v) => setNuevaCompra(prev => ({ ...prev, id_proveedor: parseInt(v) }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecciona un proveedor" />
                    </SelectTrigger>
                    <SelectContent>
                      {proveedores.map(proveedor => (
                        <SelectItem key={proveedor.id_proveedor} value={proveedor.id_proveedor.toString()}>
                          {proveedor.nombre} - {proveedor.ruc}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </CardContent>
              </Card>

              {/* Detalles de la Compra */}
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <CardTitle>Productos de la Compra</CardTitle>
                    <CardDescription>Agrega los productos incluidos en esta compra</CardDescription>
                  </div>
                  <Button onClick={agregarProducto} variant="outline">
                    <Plus className="w-4 h-4 mr-2" />
                    Agregar Producto
                  </Button>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {nuevaCompra.detalles.map((detalle, index) => (
                      <div key={index} className="flex gap-4 items-start p-4 border rounded-lg">
                        <div className="flex-1 grid grid-cols-4 gap-4">
                          <Select 
                            value={detalle.id_producto.toString()} 
                            onValueChange={(v) => actualizarDetalle(index, 'id_producto', parseInt(v))}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Selecciona producto" />
                            </SelectTrigger>
                            <SelectContent>
                              {productos.map(producto => (
                                <SelectItem key={producto.id_producto} value={producto.id_producto.toString()}>
                                  {producto.nombre} - ${producto.precio_actual}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          
                          <Input
                            id={`cantidad-${index}`}
                            type="number"
                            placeholder="Cantidad"
                            value={detalle.cantidad.toString()}
                            onChange={(e: ChangeEvent<HTMLInputElement>) => actualizarDetalle(index, 'cantidad', parseInt(e.target.value) || 0)}
                          />
                          
                          <Input
                            id={`precio-${index}`}
                            type="number"
                            step="0.01"
                            placeholder="Precio Unitario"
                            value={detalle.precio_unitario.toString()}
                            onChange={(e: ChangeEvent<HTMLInputElement>) => actualizarDetalle(index, 'precio_unitario', parseFloat(e.target.value) || 0)}
                          />
                          
                          <div className="flex items-center gap-2">
                            <span className="font-semibold">${detalle.subtotal.toFixed(2)}</span>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => eliminarDetalle(index)}
                              className="text-red-500 hover:text-red-700"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}

                    {nuevaCompra.detalles.length === 0 && (
                      <div className="text-center py-8 text-gray-500">
                        <ShoppingCart className="w-12 h-12 mx-auto mb-2 opacity-50" />
                        <p>No hay productos agregados</p>
                      </div>
                    )}
                  </div>
                  
                  {/* Total */}
                  {nuevaCompra.detalles.length > 0 && (
                    <div className="mt-6 p-4 bg-gray-50 rounded-lg border">
                      <div className="flex justify-between items-center text-lg font-bold">
                        <span>Total de la Compra:</span>
                        <span className="text-2xl text-blue-600">${calcularTotal().toFixed(2)}</span>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Botones de acción */}
              <div className="flex gap-3 justify-end">
                <Button variant="outline" onClick={() => setModalOpen(false)}>
                  Cancelar
                </Button>
                <Button onClick={handleCrearCompra} className="bg-blue-600 hover:bg-blue-700">
                  <Save className="w-4 h-4 mr-2" />
                  Registrar Compra
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Estadísticas Rápidas */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-blue-600">Total Compras</p>
                <p className="text-2xl font-bold text-blue-900">{facturas.length}</p>
              </div>
              <ShoppingCart className="h-8 w-8 text-blue-400" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-green-600">Compras Pagadas</p>
                <p className="text-2xl font-bold text-green-900">
                  {facturas.filter(f => f.estado === 'pagada').length}
                </p>
              </div>
              <Badge className="bg-green-500">✓</Badge>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-yellow-50 to-yellow-100 border-yellow-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-yellow-600">Compras Pendientes</p>
                <p className="text-2xl font-bold text-yellow-900">
                  {facturas.filter(f => f.estado === 'pendiente').length}
                </p>
              </div>
              <Badge className="bg-yellow-500">!</Badge>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-purple-600">Monto Total</p>
                <p className="text-2xl font-bold text-purple-900">
                  ${facturas.reduce((sum, f) => sum + f.total, 0).toLocaleString()}
                </p>
              </div>
              <FileText className="h-8 w-8 text-purple-400" />
            </div>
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
            id="buscar-factura"
            placeholder="Buscar por proveedor o número de factura..."
            value={searchTerm}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchTerm(e.target.value)}
            className="pl-10"
            />

              
            </div>
            
            <Select value={estadoFilter} onValueChange={setEstadoFilter}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue placeholder="Estado" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todos los estados</SelectItem>
                <SelectItem value="pagada">Pagada</SelectItem>
                <SelectItem value="pendiente">Pendiente</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      

      {/* Tabla de Facturas */}
      <Card>
        <CardHeader>
          <CardTitle>Historial de Compras</CardTitle>
          <CardDescription>Lista de todas las facturas de compra registradas</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>N° Factura</TableHead>
                <TableHead>Proveedor</TableHead>
                <TableHead>Fecha</TableHead>
                <TableHead>Total</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead>Productos</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredFacturas.map(factura => (
                <TableRow key={factura.id_factura_compra} className="hover:bg-gray-50">
                  <TableCell className="font-semibold">#{factura.id_factura_compra}</TableCell>
                  <TableCell>
                    <div>
                      <div className="font-medium">{factura.proveedor?.nombre}</div>
                      <div className="text-sm text-gray-500">{factura.proveedor?.ruc}</div>
                    </div>
                  </TableCell>
                  <TableCell>{formatFecha(factura.fecha)}</TableCell>
                  <TableCell className="font-semibold">${factura.total.toLocaleString()}</TableCell>
                  <TableCell>{getEstadoBadge(factura.estado)}</TableCell>
                  <TableCell>
                    <Badge variant="outline">
                      {factura.detalles?.length || 0} productos
                    </Badge>
                  </TableCell>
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
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Modal de Detalles */}
      <Dialog open={modalDetalleOpen} onOpenChange={setModalDetalleOpen}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>Detalles de Factura #{facturaSeleccionada?.id_factura_compra}</DialogTitle>
          </DialogHeader>
          
          {facturaSeleccionada && (
            <div className="space-y-6">
              {/* Información de la Factura */}
              <Card>
                <CardContent className="p-4">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="font-semibold">Proveedor</p>
                      <p>{facturaSeleccionada.proveedor?.nombre}</p>
                      <p className="text-gray-500">RUC: {facturaSeleccionada.proveedor?.ruc}</p>
                    </div>
                    <div>
                      <p className="font-semibold">Fecha de Compra</p>
                      <p>{formatFecha(facturaSeleccionada.fecha)}</p>
                    </div>
                    <div>
                      <p className="font-semibold">Estado</p>
                      {getEstadoBadge(facturaSeleccionada.estado)}
                    </div>
                    <div>
                      <p className="font-semibold">Total</p>
                      <p className="text-2xl font-bold text-green-600">${facturaSeleccionada.total.toLocaleString()}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Detalles de Productos */}
              <Card>
                <CardHeader>
                  <CardTitle>Productos Comprados</CardTitle>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Producto</TableHead>
                        <TableHead>Cantidad</TableHead>
                        <TableHead>Precio Unitario</TableHead>
                        <TableHead>Subtotal</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {facturaSeleccionada.detalles?.map(detalle => (
                        <TableRow key={detalle.id_detalle_compra}>
                          <TableCell>
                            <div>
                              <div className="font-medium">{detalle.producto?.nombre}</div>
                              <div className="text-sm text-gray-500">
                                {detalle.producto?.marca} - {detalle.producto?.modelo}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>{detalle.cantidad}</TableCell>
                          <TableCell>${detalle.precio_unitario.toFixed(2)}</TableCell>
                          <TableCell className="font-semibold">${detalle.subtotal.toFixed(2)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>

  );
}

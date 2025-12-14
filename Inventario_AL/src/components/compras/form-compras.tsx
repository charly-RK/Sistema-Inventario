import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { ShoppingCart, Plus, Trash2, Package, DollarSign, Warehouse, AlertCircle, Barcode } from "lucide-react"
import ToastService from "@/services/toast"
import { 
  type Compra, 
  type DetalleCompra,
  obtenerBodegas,
  obtenerPrecioCompraProveedor,
  type Bodega,
  sugerirPrecioCompra
} from "@/services/compras"
import { Alert, AlertDescription } from "@/components/ui/alert"

// Interfaces para props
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

interface FormComprasProps {
  proveedores: ProveedorForm[];
  productos: ProductoForm[];
  idUsuario: number;
  onRegistrar: (compra: Compra) => Promise<void> | void;
  onCerrar: () => void;
}

interface DetalleCompraForm extends DetalleCompra {
  producto?: ProductoForm;
  subtotal: number;
  codigo_proveedor?: string; // Nuevo campo agregado
}

interface ErroresFormulario {
  proveedor?: string;
  bodega?: string;
  detalles?: string;
  general?: string;
}

export default function FormCompras({
  proveedores,
  productos,
  idUsuario,
  onRegistrar,
  onCerrar
}: FormComprasProps) {
  const [compra, setCompra] = useState({
    id_proveedor: "",
    id_bodega_destino: ""
  });

  const [detalles, setDetalles] = useState<DetalleCompraForm[]>([]);
  const [bodegas, setBodegas] = useState<Bodega[]>([]);
  const [loading, setLoading] = useState(false);
  const [errores, setErrores] = useState<ErroresFormulario>({});

  // Estados para agregar productos
  const [productoSeleccionado, setProductoSeleccionado] = useState("");
  const [cantidad, setCantidad] = useState("");
  const [precioUnitario, setPrecioUnitario] = useState("");
  const [codigoProveedor, setCodigoProveedor] = useState(""); 

  // Filtrar proveedores activos
  const proveedoresActivos = proveedores.filter(proveedor => proveedor.estado === true);

  useEffect(() => {
    cargarBodegas();
    
    // Debug: Ver datos recibidos
    console.log("[FORM] Proveedores recibidos:", proveedores);
    console.log("[FORM] Proveedores activos:", proveedoresActivos);
    console.log("[FORM] Cantidad de proveedores activos:", proveedoresActivos.length);
    console.log("[FORM] Productos recibidos:", productos);
    console.log("[FORM] Cantidad de productos:", productos?.length || 0);
  }, []);

  const cargarBodegas = async () => {
    try {
      const response = await obtenerBodegas();
      if (response.success && response.data) {
        setBodegas(response.data);
      }
    } catch (error) {
      console.error("Error cargando bodegas:", error);
    }
  };

  const obtenerProductoPorId = (id: number): ProductoForm | undefined => {
    return productos.find(p => p.id_producto === id);
  };

  const cargarDatosSugeridos = async (idProducto: number, idProveedor: number) => {
    try {
      const { precio, codigo_proveedor } = await sugerirPrecioCompra(idProducto, idProveedor);
      
      if (precio !== null) {
        setPrecioUnitario(precio.toString());
      }
      
      if (codigo_proveedor) {
        setCodigoProveedor(codigo_proveedor);
      } else {
        // Limpiar código si no hay sugerencia
        setCodigoProveedor("");
      }
    } catch (error) {
      console.error("Error obteniendo datos sugeridos:", error);
      // No mostrar error al usuario, simplemente no sugerir datos
    }
  };

  const agregarProducto = () => {
    // Limpiar errores previos
    setErrores(prev => ({ ...prev, detalles: undefined }));

    if (!productoSeleccionado || !cantidad || !precioUnitario) {
      setErrores(prev => ({ ...prev, detalles: "Selecciona producto, cantidad y precio" }));
      return;
    }

    const producto = obtenerProductoPorId(parseInt(productoSeleccionado));
    if (!producto) {
      setErrores(prev => ({ ...prev, detalles: "Producto no encontrado" }));
      return;
    }

    const cantidadNum = parseInt(cantidad);
    const precioNum = parseFloat(precioUnitario);

    if (isNaN(cantidadNum) || cantidadNum <= 0) {
      setErrores(prev => ({ ...prev, detalles: "La cantidad debe ser mayor a 0" }));
      return;
    }

    if (isNaN(precioNum) || precioNum < 0) {
      setErrores(prev => ({ ...prev, detalles: "El precio debe ser mayor o igual a 0" }));
      return;
    }

    // Verificar si el producto ya está en la lista
    const existeProducto = detalles.find(d => d.id_producto === producto.id_producto);
    if (existeProducto) {
      setErrores(prev => ({ ...prev, detalles: "El producto ya está agregado. Puedes editarlo en la tabla." }));
      return;
    }

    const nuevoDetalle: DetalleCompraForm = {
      id_producto: producto.id_producto,
      cantidad: cantidadNum,
      precio_unitario: precioNum,
      codigo_proveedor: codigoProveedor || undefined, // Incluir código del proveedor
      producto,
      subtotal: cantidadNum * precioNum
    };

    setDetalles(prev => [...prev, nuevoDetalle]);
    
    // Limpiar campos
    setProductoSeleccionado("");
    setCantidad("");
    setPrecioUnitario("");
    setCodigoProveedor("");
  };

  const eliminarProducto = (index: number) => {
    setDetalles(prev => prev.filter((_, i) => i !== index));
  };

  const actualizarDetalle = (index: number, campo: 'cantidad' | 'precio_unitario' | 'codigo_proveedor', valor: string) => {
    if (campo === 'codigo_proveedor') {
      // Actualizar código del proveedor
      setDetalles(prev => prev.map((detalle, i) => {
        if (i === index) {
          return { ...detalle, codigo_proveedor: valor };
        }
        return detalle;
      }));
      return;
    }

    // Para cantidad y precio
    const valorNum = parseFloat(valor);
    if (isNaN(valorNum) || valorNum < 0) return;

    setDetalles(prev => prev.map((detalle, i) => {
      if (i === index) {
        const nuevoDetalle = { 
          ...detalle, 
          [campo]: campo === 'cantidad' ? Math.floor(valorNum) : valorNum 
        };
        nuevoDetalle.subtotal = nuevoDetalle.cantidad * nuevoDetalle.precio_unitario;
        return nuevoDetalle;
      }
      return detalle;
    }));
  };

  const calcularTotal = (): number => {
    return detalles.reduce((total, detalle) => total + detalle.subtotal, 0);
  };

  const validarFormulario = (): boolean => {
    const nuevosErrores: ErroresFormulario = {};

    if (!compra.id_proveedor) {
      nuevosErrores.proveedor = "Selecciona un proveedor";
    }

    if (!compra.id_bodega_destino) {
      nuevosErrores.bodega = "Selecciona una bodega de destino";
    }

    if (detalles.length === 0) {
      nuevosErrores.detalles = "Agrega al menos un producto";
    }

    // Validar que todos los detalles tengan valores válidos
    const detallesInvalidos = detalles.some(d => 
      d.cantidad <= 0 || 
      d.precio_unitario < 0 || 
      isNaN(d.cantidad) || 
      isNaN(d.precio_unitario)
    );
    
    if (detallesInvalidos) {
      nuevosErrores.detalles = "Todos los productos deben tener cantidad mayor a 0 y precio válido";
    }

    setErrores(nuevosErrores);
    return Object.keys(nuevosErrores).length === 0;
  };

  const limpiarFormulario = () => {
    setCompra({
      id_proveedor: "",
      id_bodega_destino: ""
    });
    setDetalles([]);
    setProductoSeleccionado("");
    setCantidad("");
    setPrecioUnitario("");
    setCodigoProveedor("");
    setErrores({});
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validarFormulario()) {
      ToastService.warning("Por favor completa todos los campos requeridos correctamente");
      return;
    }

    setLoading(true);

    try {
      // Preparar datos para enviar
      const compraData: Compra = {
        id_proveedor: parseInt(compra.id_proveedor),
        id_usuario: idUsuario,
        detalles: detalles.map(d => ({
          id_producto: d.id_producto,
          cantidad: d.cantidad,
          precio_unitario: d.precio_unitario,
          codigo_proveedor: d.codigo_proveedor || undefined 
        })),
        id_bodega_destino: parseInt(compra.id_bodega_destino)
      };

      console.log("Enviando datos de compra:", compraData);
      
      // Ejecutar onRegistrar y esperar si es una promesa
      const resultado = onRegistrar(compraData);
      if (resultado instanceof Promise) {
        await resultado;
      }
      
      // Mostrar éxito y limpiar formulario
      ToastService.success("Compra registrada correctamente");
      limpiarFormulario();
      
      // Cerrar el formulario después de un breve delay
      setTimeout(() => {
        onCerrar();
      }, 1500);
      
    } catch (error: any) {
      console.error("Error al procesar compra:", error);
      
      // Mostrar mensaje de error específico si está disponible
      const mensajeError = error?.message || "Error al registrar la compra";
      ToastService.error(mensajeError);
      
      setErrores({ general: mensajeError });
    } finally {
      setLoading(false);
    }
  };

  const proveedorSeleccionado = proveedoresActivos.find(p => p.id_proveedor.toString() === compra.id_proveedor);
  const bodegasAlmacenamiento = bodegas.filter(b => b.tipo === 'bodega');

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Información de la compra */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShoppingCart className="h-5 w-5" />
            Nueva Compra
          </CardTitle>
          <CardDescription>
            Registra una nueva compra de productos
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="proveedor">Proveedor *</Label>
              {proveedoresActivos.length === 0 ? (
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    No hay proveedores activos disponibles. Por favor, active o registre proveedores primero.
                  </AlertDescription>
                </Alert>
              ) : (
                <>
                  <Select 
                    value={compra.id_proveedor} 
                    onValueChange={(value) => {
                      setCompra(prev => ({ ...prev, id_proveedor: value }));
                      setErrores(prev => ({ ...prev, proveedor: undefined }));
                      // Limpiar detalles cuando cambia el proveedor
                      setDetalles([]);
                    }}
                  >
                    <SelectTrigger className={errores.proveedor ? "border-red-500" : ""}>
                      <SelectValue placeholder="Seleccionar proveedor activo" />
                    </SelectTrigger>
                    <SelectContent>
                      {proveedoresActivos.map((proveedor) => (
                        <SelectItem key={proveedor.id_proveedor} value={proveedor.id_proveedor.toString()}>
                          <div>
                            <div className="font-medium">{proveedor.nombre}</div>
                            <div className="text-xs text-gray-500">RUC: {proveedor.ruc}</div>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errores.proveedor && <p className="text-red-500 text-xs mt-1">{errores.proveedor}</p>}
                  
                  {/* Información sobre proveedores inactivos */}
                  {proveedores.length > 0 && proveedoresActivos.length === 0 && (
                    <div className="mt-3 p-3 bg-amber-50 border border-amber-200 rounded-md">
                      <p className="text-sm text-amber-800">
                        <strong>Nota:</strong> Hay {proveedores.length} proveedor(es) registrados pero todos están inactivos.
                      </p>
                    </div>
                  )}
                  
                  {proveedoresActivos.length > 0 && proveedores.length > proveedoresActivos.length && (
                    <div className="mt-2 text-xs text-gray-500">
                      Mostrando {proveedoresActivos.length} de {proveedores.length} proveedores (los inactivos están ocultos)
                    </div>
                  )}
                </>
              )}
            </div>

            <div>
              <Label htmlFor="bodega">Bodega de Destino *</Label>
              <Select 
                value={compra.id_bodega_destino} 
                onValueChange={(value) => {
                  setCompra(prev => ({ ...prev, id_bodega_destino: value }));
                  setErrores(prev => ({ ...prev, bodega: undefined }));
                }}
              >
                <SelectTrigger className={errores.bodega ? "border-red-500" : ""}>
                  <SelectValue placeholder="Seleccionar bodega" />
                </SelectTrigger>
                <SelectContent>
                  {bodegasAlmacenamiento.map((bodega) => (
                    <SelectItem key={bodega.id_bodega} value={bodega.id_bodega.toString()}>
                      <div className="flex items-center gap-2">
                        <Warehouse className="w-4 h-4" />
                        <span>{bodega.nombre}</span>
                        {bodega.descripcion && <span className="text-xs text-gray-500">- {bodega.descripcion}</span>}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errores.bodega && <p className="text-red-500 text-xs mt-1">{errores.bodega}</p>}
            </div>
          </div>

          {proveedorSeleccionado && (
            <div className="bg-blue-50 p-3 rounded-lg border border-blue-200">
              <h4 className="font-medium text-blue-800 mb-1">Información del Proveedor</h4>
              <div className="text-sm text-blue-700">
                <p><strong>RUC:</strong> {proveedorSeleccionado.ruc}</p>
                {proveedorSeleccionado.telefono && <p><strong>Teléfono:</strong> {proveedorSeleccionado.telefono}</p>}
                {proveedorSeleccionado.correo && <p><strong>Email:</strong> {proveedorSeleccionado.correo}</p>}
                {proveedorSeleccionado.direccion && <p><strong>Dirección:</strong> {proveedorSeleccionado.direccion}</p>}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Agregar productos */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Package className="h-5 w-5" />
            Agregar Productos
          </CardTitle>
          <CardDescription>
            {productos.length === 0 ? (
              "No hay productos disponibles"
            ) : (
              `Selecciona entre ${productos.length} productos disponibles`
            )}

            {!compra.id_proveedor && (
              <p className="text-xs text-amber-600 mt-1">
                Selecciona un proveedor para habilitar los productos
              </p>
            )}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {productos.length === 0 ? (
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                No hay productos disponibles. Por favor, registra productos primero.
              </AlertDescription>
            </Alert>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
                <div>
                  <Label htmlFor="producto_select">Producto</Label>
                  <Select 
                    value={productoSeleccionado} 
                    onValueChange={(value) => {
                      setProductoSeleccionado(value);
                      
                      if (compra.id_proveedor && value) {
                        cargarDatosSugeridos(parseInt(value), parseInt(compra.id_proveedor));
                      }
                    }}
                    disabled={!compra.id_proveedor}
                  >
                    <SelectTrigger id="producto_select">
                      <SelectValue placeholder={
                        compra.id_proveedor 
                          ? "Seleccionar producto" 
                          : "Primero selecciona un proveedor"
                      } />
                    </SelectTrigger>
                    <SelectContent>
                      {productos.map((producto) => (
                        <SelectItem key={producto.id_producto} value={producto.id_producto.toString()}>
                          <div>
                            <div className="font-medium">{producto.nombre}</div>
                            <div className="text-xs text-gray-500">{producto.marca} - {producto.modelo}</div>
                            <div className="text-xs text-blue-600">Stock actual: {producto.cantidad_disponible}</div>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="cantidad_input">Cantidad</Label>
                  <Input
                    id="cantidad_input"
                    type="number"
                    min="1"
                    step="1"
                    value={cantidad}
                    onChange={(e) => setCantidad(e.target.value)}
                    placeholder="0"
                    disabled={!productoSeleccionado}
                  />
                </div>

                <div>
                  <Label htmlFor="precio_input">Precio Unitario</Label>
                  <Input
                    id="precio_input"
                    type="number"
                    min="0"
                    step="0.01"
                    value={precioUnitario}
                    onChange={(e) => setPrecioUnitario(e.target.value)}
                    placeholder="0.00"
                    disabled={!productoSeleccionado}
                  />
                </div>

                <div>
                  <Label htmlFor="codigo_proveedor_input">
                    <div className="flex items-center gap-1">
                      <Barcode className="w-3 h-3" />
                      Código Proveedor
                    </div>
                  </Label>
                  <Input
                    id="codigo_proveedor_input"
                    type="text"
                    value={codigoProveedor}
                    onChange={(e) => setCodigoProveedor(e.target.value)}
                    placeholder="Ej: FPOGAMGP650BR80"
                    disabled={!productoSeleccionado}
                    className="text-sm"
                  />
                </div>

                <Button 
                  type="button" 
                  onClick={agregarProducto}
                  className="bg-green-600 hover:bg-green-700"
                  disabled={!productoSeleccionado || !cantidad || !precioUnitario}
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Agregar
                </Button>
              </div>

              {errores.detalles && (
                <p className="text-red-500 text-sm">{errores.detalles}</p>
              )}
            </>
          )}
        </CardContent>
      </Card>

      {/* Lista de productos */}
      {detalles.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Productos de la Compra</CardTitle>
            <CardDescription>
              {detalles.length} producto{detalles.length !== 1 ? 's' : ''} agregado{detalles.length !== 1 ? 's' : ''}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Producto</TableHead>
                  <TableHead>Cantidad</TableHead>
                  <TableHead>Precio Unit.</TableHead>
                  <TableHead>Código Proveedor</TableHead>
                  <TableHead>Subtotal</TableHead>
                  <TableHead className="w-16">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {detalles.map((detalle, index) => (
                  <TableRow key={index}>
                    <TableCell>
                      <div>
                        <div className="font-medium">{detalle.producto?.nombre}</div>
                        <div className="text-xs text-gray-500">
                          {detalle.producto?.marca} - {detalle.producto?.modelo}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Input
                        id={`cantidad-${index}`}
                        type="number"
                        min="1"
                        step="1"
                        value={String(detalle.cantidad)}
                        onChange={(e) => actualizarDetalle(index, 'cantidad', e.target.value)}
                        className="w-20"
                      />
                    </TableCell>
                    <TableCell>
                      <Input
                        id={`precio-${index}`}
                        type="number"
                        min="0"
                        step="0.01"
                        value={String(detalle.precio_unitario)} 
                        onChange={(e) => actualizarDetalle(index, 'precio_unitario', e.target.value)}
                        className="w-24"
                      />
                    </TableCell>
                    <TableCell>
                      <Input
                        id={`codigo-${index}`}
                        type="text"
                        value={detalle.codigo_proveedor || ""}
                        onChange={(e) => actualizarDetalle(index, 'codigo_proveedor', e.target.value)}
                        placeholder="Código proveedor"
                        className="w-32 text-sm"
                      />
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="font-mono">
                        ${detalle.subtotal.toFixed(2)}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => eliminarProducto(index)}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            <div className="mt-4 flex justify-end">
              <div className="bg-gray-50 p-4 rounded-lg border">
                <div className="flex items-center gap-2 text-lg font-semibold">
                  <DollarSign className="w-5 h-5" />
                  Total: ${calcularTotal().toFixed(2)}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {errores.general && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-700 text-sm">{errores.general}</p>
        </div>
      )}

      {/* Botones de acción */}
      <div className="flex gap-3 pt-4 border-t">
        <Button 
          type="button" 
          variant="outline" 
          className="flex-1" 
          onClick={onCerrar}
          disabled={loading}
        >
          Cancelar
        </Button>
        <Button 
          type="submit" 
          className="flex-1 bg-blue-600 hover:bg-blue-700" 
          disabled={
            loading || 
            detalles.length === 0 || 
            proveedoresActivos.length === 0 || 
            productos.length === 0
          }
        >
          {loading ? "Registrando..." : (
            <>
              <ShoppingCart className="w-4 h-4 mr-2" />
              Registrar Compra (${calcularTotal().toFixed(2)})
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
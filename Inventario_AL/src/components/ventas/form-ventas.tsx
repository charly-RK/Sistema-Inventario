import { useState, ChangeEvent, useEffect, useMemo } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  Plus, 
  Save, 
  Trash2, 
  FileText, 
  Search, 
  User, 
  Building,
  X,
  BadgeCheck,
  Store,
  AlertTriangle,
  ShieldAlert,
  AlertCircle
} from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import ToastService from "@/services/toast";
import { ventasService, type ClienteBusquedaResponse, type ClienteData } from "@/services/ventas";
import { getUsuarioActual } from "@/services/auth";

// Modal Component
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

// Interfaces actualizadas
interface Producto {
  id_producto: number;
  nombre: string;
  marca: string;
  modelo: string;
  precio: number;
  cantidad_disponible: number;
  descripcion?: string;
  categoria?: string;
}

interface DetalleVenta {
  id_producto: number;
  cantidad: number;
  precio_unitario: number;
  subtotal: number;
  id_bodega: number;
  producto?: Producto;
}

interface ClienteVenta {
  nombres: string;
  apellidos?: string;
  cedula_ruc: string;
  direccion?: string;
  telefono?: string;
  correo?: string;
  tipo_cliente?: "persona" | "empresa";
  id_usuario?: number;
}

interface CreditoVenta {
  numero_cuotas: number;
  fecha_vencimiento: string;
}

interface VentaRequest {
  clienteData: ClienteVenta;
  id_usuario_vendedor: number;
  detalles: Omit<DetalleVenta, 'producto' | 'subtotal'>[];
  metodo_pago: "efectivo" | "transferencia" | "tarjeta" | "mixto" | "credito";
  total: number;
  observaciones?: string;
  credito?: CreditoVenta;
}

interface FormVentasProps {
  productos: Producto[];
  onRegistrar: (venta: VentaRequest) => void;
  onCerrar: () => void;
}

export default function FormVentas({
  productos,
  onRegistrar,
  onCerrar,
}: FormVentasProps) {
  const [cliente, setCliente] = useState<ClienteVenta>({
    nombres: "",
    apellidos: "",
    cedula_ruc: "",
    direccion: "",
    telefono: "",
    correo: "",
    tipo_cliente: "persona",
  });

  const [buscarCedula, setBuscarCedula] = useState("");
  const [buscandoCliente, setBuscandoCliente] = useState(false);
  const [clienteBusqueda, setClienteBusqueda] = useState<ClienteBusquedaResponse | null>(null);
  const [descuentoAplicado, setDescuentoAplicado] = useState(false);
  const [porcentajeDescuento, setPorcentajeDescuento] = useState("");
  const [usuarioActual, setUsuarioActual] = useState<any>(null);
  const [validacionEspecial, setValidacionEspecial] = useState<string | null>(null);

  const [detalles, setDetalles] = useState<DetalleVenta[]>([]);
  const [metodoPago, setMetodoPago] = useState<"efectivo" | "transferencia" | "tarjeta" | "mixto" | "credito">("efectivo");
  const [observaciones, setObservaciones] = useState("");
  const [credito, setCredito] = useState<CreditoVenta>({
    numero_cuotas: 1,
    fecha_vencimiento: new Date().toISOString().split('T')[0],
  });

  const [busquedaProducto, setBusquedaProducto] = useState("");
  const [filtroCategoria, setFiltroCategoria] = useState("todos");
  const [errores, setErrores] = useState<string[]>([]);
  const [advertencias, setAdvertencias] = useState<string[]>([]);
  
  const [bodegas] = useState([
    { id_bodega: 1, nombre: "Bodega Principal" },
    { id_bodega: 2, nombre: "Bodega Secundaria" }
  ]);

  // Estado para el modal de confirmación
  const [showModalConfirmacion, setShowModalConfirmacion] = useState(false);
  const [ventaDataPendiente, setVentaDataPendiente] = useState<VentaRequest | null>(null);

  // Obtener usuario actual al cargar el componente
  useEffect(() => {
    const usuario = getUsuarioActual();
    if (usuario) {
      setUsuarioActual(usuario);
    } else {
      ToastService.error("No se pudo obtener el usuario. Por favor, inicie sesión nuevamente.");
      onCerrar();
    }
  }, []);

  // Validación automática cuando cambian los datos
  useEffect(() => {
    if (usuarioActual) {
      validarFormularioEnTiempoReal();
    }
  }, [
    cliente,
    detalles,
    metodoPago,
    credito,
    usuarioActual,
    cliente.id_usuario,
    descuentoAplicado
  ]);

  // Validación automática en tiempo real
  const validarFormularioEnTiempoReal = () => {
    const erroresTemp: string[] = [];
    const advertenciasTemp: string[] = [];

    // Validar usuario actual
    if (!usuarioActual) {
      erroresTemp.push("No se pudo identificar al vendedor. Por favor, inicie sesión nuevamente.");
    }

    // Validar cliente
    if (!cliente?.nombres || cliente.nombres.trim() === "") {
      erroresTemp.push("El nombre del cliente es obligatorio.");
    }
    
    // Validar que el nombre tenga al menos 2 caracteres
    if (cliente?.nombres && cliente.nombres.trim().length < 2) {
      erroresTemp.push("El nombre del cliente debe tener al menos 2 caracteres.");
    }
    
    if (!cliente?.cedula_ruc || cliente.cedula_ruc.trim() === "") {
      erroresTemp.push("La cédula o RUC del cliente es obligatoria.");
    } else {
      // Validar formato de cédula/RUC
      if (!validarCedulaRuc(cliente.cedula_ruc)) {
        erroresTemp.push("La cédula o RUC debe contener solo números y tener 10 o 13 dígitos.");
      }
    }
    
    // Validar email si se proporciona
    if (cliente?.correo && cliente.correo.trim() !== "") {
      if (!validarEmail(cliente.correo)) {
        erroresTemp.push("El correo electrónico no tiene un formato válido.");
      }
    }
    
    // Validar teléfono si se proporciona
    if (cliente?.telefono && cliente.telefono.trim() !== "") {
      if (!validarTelefono(cliente.telefono)) {
        erroresTemp.push("El teléfono solo puede contener números, espacios, guiones y paréntesis.");
      }
    }

    // Validar que el vendedor no sea el mismo que el cliente
    if (usuarioActual && cliente.id_usuario && usuarioActual.id_usuario === cliente.id_usuario) {
      setValidacionEspecial("No puede registrar una venta a sí mismo.");
      erroresTemp.push("No puede registrar una venta a sí mismo.");
    } else {
      setValidacionEspecial(null);
    }

    // Validar productos
    if (detalles.length === 0) {
      erroresTemp.push("Debe agregar al menos un producto a la venta.");
    }

    detalles.forEach((detalle, index) => {
      if (!detalle.id_producto || detalle.id_producto === 0)
        erroresTemp.push(`Producto ${index + 1}: Debe seleccionar un producto.`);
      if (!detalle.cantidad || detalle.cantidad <= 0)
        erroresTemp.push(`Producto ${index + 1}: Cantidad debe ser mayor a 0.`);
      if (!detalle.id_bodega)
        erroresTemp.push(`Producto ${index + 1}: Debe seleccionar una bodega.`);
      
      if (detalle.precio_unitario <= 0) {
        erroresTemp.push(`Producto ${index + 1}: El precio debe ser mayor a 0.`);
      }

      const prod = productos.find((p) => p.id_producto === detalle.id_producto);
      if (prod) {
        if (detalle.cantidad > prod.cantidad_disponible)
          erroresTemp.push(
            `Producto ${prod.nombre}: Stock insuficiente (disponible ${prod.cantidad_disponible}).`
          );
        
        // Advertencia si precio es muy diferente al base
        const porcentajeDiferencia = Math.abs((detalle.precio_unitario - prod.precio) / prod.precio);
        if (porcentajeDiferencia > 0.5) {
          advertenciasTemp.push(`Producto "${prod.nombre}": El precio ingresado difiere significativamente del precio base (${(porcentajeDiferencia * 100).toFixed(1)}%)`);
        }
        
        // Advertencia si stock es bajo
        if (prod.cantidad_disponible < 10 && prod.cantidad_disponible > 0) {
          advertenciasTemp.push(`Producto "${prod.nombre}": Stock bajo (${prod.cantidad_disponible} unidades)`);
        }
        
        // Advertencia si stock es crítico
        if (prod.cantidad_disponible <= 0) {
          advertenciasTemp.push(`Producto "${prod.nombre}": Sin stock disponible`);
        }
      }
    });

    // Validar crédito si el método de pago es crédito
    if (metodoPago === "credito") {
      if (!credito.numero_cuotas || credito.numero_cuotas <= 0) {
        erroresTemp.push("El número de cuotas debe ser mayor a 0.");
      }
      
      if (credito.numero_cuotas > 36) {
        erroresTemp.push("El número máximo de cuotas es 36.");
      }
      
      if (!credito.fecha_vencimiento) {
        erroresTemp.push("Debe especificar la fecha de vencimiento de la primera cuota.");
      } else {
        const fechaVencimiento = new Date(credito.fecha_vencimiento);
        const fechaHoy = new Date();
        fechaHoy.setHours(0, 0, 0, 0);
        
        if (fechaVencimiento < fechaHoy) {
          erroresTemp.push("La fecha de vencimiento no puede ser anterior a hoy.");
        }
        
        // Validar que la fecha no sea más de 5 años en el futuro
        const fechaMaxima = new Date();
        fechaMaxima.setFullYear(fechaMaxima.getFullYear() + 5);
        
        if (fechaVencimiento > fechaMaxima) {
          erroresTemp.push("La fecha de vencimiento no puede ser más de 5 años en el futuro.");
        }
      }
    }

    // Validar monto mínimo de venta
    const totalVenta = calcularTotal();
    if (detalles.length > 0 && totalVenta < 0.01) {
      erroresTemp.push("El monto total de la venta debe ser mayor a $0.01.");
    }

    // Validar máximo monto de venta (opcional)
    const MAXIMO_VENTA = 100000; // $100,000
    if (totalVenta > MAXIMO_VENTA) {
      advertenciasTemp.push(`El monto total (${totalVenta.toFixed(2)}) excede el límite de $${MAXIMO_VENTA.toLocaleString()}.`);
    }

    // Actualizar estados
    setErrores(erroresTemp);
    setAdvertencias(advertenciasTemp);
  };

  // Obtener categorías únicas de productos
  const categorias = useMemo(() => {
    const cats = productos
      .map(p => p.categoria)
      .filter((cat): cat is string => cat !== undefined && cat !== null && cat !== '')
      .filter((cat, index, self) => self.indexOf(cat) === index);
    return ["todos", ...cats];
  }, [productos]);

  // Filtrar productos basado en búsqueda
  const productosFiltrados = useMemo(() => {
    return productos.filter(producto => {
      const searchTerm = busquedaProducto.toLowerCase();
      const coincideBusqueda = 
        !busquedaProducto ||
        producto.nombre.toLowerCase().includes(searchTerm) ||
        (producto.marca && producto.marca.toLowerCase().includes(searchTerm)) ||
        (producto.modelo && producto.modelo.toLowerCase().includes(searchTerm)) ||
        (producto.descripcion && producto.descripcion.toLowerCase().includes(searchTerm));
      
      const coincideCategoria = 
        filtroCategoria === "todos" || 
        producto.categoria === filtroCategoria;
      
      return coincideBusqueda && coincideCategoria;
    });
  }, [productos, busquedaProducto, filtroCategoria]);

  // Buscar cliente por cédula/RUC
  const handleBuscarCliente = async () => {
    if (!buscarCedula.trim()) {
      ToastService.warning("Ingrese una cédula o RUC para buscar");
      return;
    }

    setBuscandoCliente(true);
    try {
      const response = await ventasService.buscarCliente(buscarCedula.trim());
      
      if (response && response.success && response.data) {
        const clienteData = response.data;
        setClienteBusqueda(clienteData);
        
        // Determinar qué datos usar
        let datosUsar = clienteData.datos_cliente;
        if (clienteData.datos_usuario && !clienteData.datos_cliente) {
          // Solo usuario, no cliente vinculado
          datosUsar = {
            id_cliente: 0,
            cedula_ruc: clienteData.datos_usuario.cedula_ruc,
            nombres: clienteData.datos_usuario.nombre,
            apellidos: "",
            telefono: clienteData.datos_usuario.telefono,
            correo: clienteData.datos_usuario.correo,
            direccion: clienteData.datos_usuario.direccion,
            tipo_cliente: "persona",
            id_usuario: clienteData.datos_usuario.id_usuario
          };
        }

        // Configurar cliente en el formulario
        setCliente({
          nombres: datosUsar?.nombres || "",
          apellidos: datosUsar?.apellidos || "",
          cedula_ruc: datosUsar?.cedula_ruc || buscarCedula.trim(),
          direccion: datosUsar?.direccion || "",
          telefono: datosUsar?.telefono || "",
          correo: datosUsar?.correo || "",
          tipo_cliente: (datosUsar?.tipo_cliente as "persona" | "empresa") || "persona",
          id_usuario: datosUsar?.id_usuario
        });

        // Configurar información de descuento si es empleado
        if (clienteData.es_empleado && clienteData.descuento_info) {
          setDescuentoAplicado(true);
          setPorcentajeDescuento(clienteData.descuento_info.porcentaje_texto);
          ToastService.success(`Empleado encontrado: ${clienteData.datos_usuario?.nombre} - Descuento ${clienteData.descuento_info.porcentaje_texto} aplicado`);
        } else if (clienteData.encontrado) {
          setDescuentoAplicado(false);
          setPorcentajeDescuento("");
          ToastService.success("Cliente encontrado");
        } else {
          setDescuentoAplicado(false);
          setPorcentajeDescuento("");
          ToastService.info("Cliente no encontrado. Complete los datos para crear uno nuevo.");
        }
      } else {
        // No encontrado
        setClienteBusqueda(null);
        setCliente(prev => ({
          ...prev,
          cedula_ruc: buscarCedula.trim()
        }));
        setDescuentoAplicado(false);
        setPorcentajeDescuento("");
        ToastService.info("Cliente no encontrado. Complete los datos para crear uno nuevo.");
      }
    } catch (error: any) {
      console.error("Error al buscar cliente:", error);
      setClienteBusqueda(null);
      setDescuentoAplicado(false);
      setPorcentajeDescuento("");
      // Crear nuevo cliente con la cédula ingresada
      setCliente(prev => ({
        ...prev,
        cedula_ruc: buscarCedula.trim()
      }));
      ToastService.info("Cliente no encontrado. Complete los datos para crear uno nuevo.");
    } finally {
      setBuscandoCliente(false);
    }
  };

  // Actualizar datos del cliente
  const actualizarCliente = (campo: keyof ClienteVenta, valor: any) => {
    setCliente((prev) => ({ ...prev, [campo]: valor }));
    // Si se actualiza manualmente, asumir que no es empleado
    if (campo !== 'cedula_ruc') {
      setDescuentoAplicado(false);
      setPorcentajeDescuento("");
    }
  };

  // Agregar un nuevo producto al detalle
  const agregarProducto = (producto?: Producto) => {
    const precio = producto?.precio || 0;
    const nuevoDetalle: DetalleVenta = {
      id_producto: producto?.id_producto || 0,
      cantidad: 1,
      precio_unitario: precio,
      subtotal: precio * 1,
      id_bodega: 1,
      producto: producto
    };
    
    setDetalles(prev => [...prev, nuevoDetalle]);
    
    if (producto) {
      setBusquedaProducto("");
    }
  };

  // Buscar y agregar producto rápidamente
  const agregarProductoRapido = (producto: Producto) => {
    const existe = detalles.some(d => d.id_producto === producto.id_producto);
    if (existe) {
      ToastService.warning("Este producto ya está en la venta");
      return;
    }
    
    agregarProducto(producto);
    ToastService.success(`Producto "${producto.nombre}" agregado`);
  };

  // Actualizar los campos del detalle
  const actualizarDetalle = (index: number, campo: string, valor: any) => {
    setDetalles(prev => {
      const nuevosDetalles = [...prev];
      const detalleActual = { ...nuevosDetalles[index] };
      
      if (campo === 'id_producto') {
        detalleActual.id_producto = Number(valor) || 0;
      } else if (campo === 'cantidad') {
        detalleActual.cantidad = Number(valor) || 1;
      } else if (campo === 'precio_unitario') {
        detalleActual.precio_unitario = Number(valor) || 0;
      } else if (campo === 'id_bodega') {
        detalleActual.id_bodega = Number(valor) || 1;
      }

      if (campo === "id_producto") {
        const prod = productos.find((p) => p.id_producto === Number(valor));
        if (prod) {
          detalleActual.precio_unitario = prod.precio;
          detalleActual.subtotal = (detalleActual.cantidad || 1) * prod.precio;
          detalleActual.producto = prod;
        } else {
          detalleActual.producto = undefined;
          detalleActual.subtotal = (detalleActual.cantidad || 1) * (detalleActual.precio_unitario || 0);
        }
      }

      if (campo === "cantidad" || campo === "precio_unitario") {
        const cantidad = Number(detalleActual.cantidad) || 1;
        const precio = Number(detalleActual.precio_unitario) || 0;
        detalleActual.subtotal = cantidad * precio;
      }

      nuevosDetalles[index] = detalleActual;
      return nuevosDetalles;
    });
  };

  // Eliminar un detalle de la venta
  const eliminarDetalle = (index: number) => {
    setDetalles(prev => prev.filter((_, i) => i !== index));
  };

  // Calcular el subtotal de la venta (sin descuentos)
  const calcularSubtotal = (): number => {
    return detalles.reduce((t, d) => {
      const subtotal = Number(d.subtotal) || 0;
      return t + subtotal;
    }, 0);
  };

  // Calcular el total de la venta (con descuentos)
  const calcularTotal = (): number => {
    const subtotal = calcularSubtotal();
    
    // Aplicar descuento si es empleado
    if (descuentoAplicado && porcentajeDescuento) {
      const porcentajeStr = porcentajeDescuento.replace('%', '').replace(',', '.');
      const porcentaje = parseFloat(porcentajeStr) || 0;
      const descuentoDecimal = porcentaje / 100;
      return subtotal * (1 - descuentoDecimal);
    }
    
    return subtotal;
  };

  // Calcular monto de descuento
  const calcularDescuento = (): number => {
    if (descuentoAplicado && porcentajeDescuento) {
      const subtotal = calcularSubtotal();
      const porcentajeStr = porcentajeDescuento.replace('%', '').replace(',', '.');
      const porcentaje = parseFloat(porcentajeStr) || 0;
      const descuentoDecimal = porcentaje / 100;
      return subtotal * descuentoDecimal;
    }
    return 0;
  };

  // Actualizar crédito
  const actualizarCredito = (campo: keyof CreditoVenta, valor: any) => {
    setCredito(prev => ({ ...prev, [campo]: valor }));
  };

  // Validación de formato de cédula/RUC
  const validarCedulaRuc = (cedula: string): boolean => {
    if (!cedula || cedula.trim() === "") return false;
    
    // Validar que solo contenga números (para cédula/RUC ecuatoriano)
    const soloNumeros = /^\d+$/.test(cedula);
    if (!soloNumeros) return false;
    
    // Validar longitud (cédula: 10 dígitos, RUC: 13 dígitos)
    if (cedula.length !== 10 && cedula.length !== 13) return false;
    
    return true;
  };

  // Validación de formato de email
  const validarEmail = (email: string): boolean => {
    if (!email || email.trim() === "") return true; // Email es opcional
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  // Validación de formato de teléfono
  const validarTelefono = (telefono: string): boolean => {
    if (!telefono || telefono.trim() === "") return true; // Teléfono es opcional
    
    // Aceptar números, espacios, guiones y paréntesis
    const telefonoRegex = /^[\d\s\-\+\(\)]+$/;
    return telefonoRegex.test(telefono);
  };

  // Validar los datos del formulario - ACTUALIZADA
  const validarFormulario = (): boolean => {
    // Usar el estado actual de errores (ya validado en tiempo real)
    return errores.length === 0;
  };

  // Registrar la venta
  const handleRegistrar = () => {
    // Primero actualizar validación
    validarFormularioEnTiempoReal();
    
    // Verificar si hay errores después de la validación
    if (errores.length > 0) {
      ToastService.error("Corrija los errores antes de registrar la venta");
      return;
    }

    if (!usuarioActual) {
      ToastService.error("No se pudo identificar al vendedor.");
      return;
    }

    const total = calcularTotal();
    
    if (!cliente) {
      ToastService.error("Datos del cliente no válidos");
      return;
    }

    const ventaData: VentaRequest = {
      clienteData: {
        nombres: cliente.nombres?.trim() || "",
        apellidos: cliente.apellidos?.trim() || "",
        cedula_ruc: cliente.cedula_ruc?.trim() || "",
        direccion: cliente.direccion?.trim() || "",
        telefono: cliente.telefono?.trim() || "",
        correo: cliente.correo?.trim() || "",
        tipo_cliente: cliente.tipo_cliente || "persona",
        id_usuario: cliente.id_usuario
      },
      id_usuario_vendedor: usuarioActual.id_usuario, // USUARIO ACTUAL
      detalles: detalles.map(d => ({
        id_producto: Number(d.id_producto) || 0,
        cantidad: Number(d.cantidad) || 1,
        precio_unitario: Number(d.precio_unitario) || 0,
        id_bodega: Number(d.id_bodega) || 1
      })),
      metodo_pago: metodoPago,
      total: total,
      observaciones: observaciones.trim() || "",
      credito: metodoPago === "credito" ? {
        numero_cuotas: Number(credito.numero_cuotas) || 1,
        fecha_vencimiento: credito.fecha_vencimiento,
      } : undefined,
    };

    // Confirmación especial si hay advertencias
    if (advertencias.length > 0) {
      setVentaDataPendiente(ventaData);
      setShowModalConfirmacion(true);
      return;
    }

    // Si no hay advertencias, registrar directamente
    onRegistrar(ventaData);
  };

  // Confirmar registro con advertencias
  const handleConfirmarConAdvertencias = () => {
    if (ventaDataPendiente) {
      onRegistrar(ventaDataPendiente);
      setShowModalConfirmacion(false);
      setVentaDataPendiente(null);
    }
  };

  // Cancelar registro con advertencias
  const handleCancelarConAdvertencias = () => {
    setShowModalConfirmacion(false);
    setVentaDataPendiente(null);
    ToastService.info("Registro cancelado. Revise las advertencias antes de continuar.");
  };

  // Función auxiliar para formatear precio de forma segura
  const formatPrecio = (precio: any): string => {
    if (typeof precio === 'number') {
      return precio.toFixed(2);
    }
    if (typeof precio === 'string') {
      const num = parseFloat(precio);
      return isNaN(num) ? '0.00' : num.toFixed(2);
    }
    return '0.00';
  };

  // Obtener número seguro para cálculos
  const getNumeroSeguro = (valor: any): number => {
    if (typeof valor === 'number') return valor;
    if (typeof valor === 'string') {
      const num = parseFloat(valor);
      return isNaN(num) ? 0 : num;
    }
    return 0;
  };

  // Determinar si el botón debe estar deshabilitado
  const isBotonesDeshabilitados = () => {
    return productos.length === 0 || !usuarioActual || errores.length > 0;
  };

  // Mostrar loading si no hay usuario
  if (!usuarioActual) {
    return (
      <div className="space-y-6 p-4">
        <Card>
          <CardContent className="p-8 text-center">
            <p className="text-gray-500">Cargando información del vendedor...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4">
      {/* Modal de Confirmación de Advertencias */}
      <Dialog open={showModalConfirmacion} onOpenChange={setShowModalConfirmacion}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-yellow-600">
              <AlertTriangle className="w-5 h-5" />
              Confirmación de Registro
            </DialogTitle>
            <DialogDescription className="text-gray-600">
              Se han detectado {advertencias.length} advertencias que deben ser revisadas antes de continuar.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5 flex-shrink-0" />
                <div className="flex-1">
                  <h4 className="font-medium text-yellow-800 mb-2">Advertencias detectadas:</h4>
                  <ul className="pl-5 space-y-1 text-sm text-yellow-700 max-h-40 overflow-y-auto">
                    {advertencias.map((adv, idx) => (
                      <li key={idx} className="py-1">{adv}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h4 className="font-medium text-blue-800 mb-2">Resumen de la venta:</h4>
              <div className="space-y-1 text-sm text-blue-700">
                <div className="flex justify-between">
                  <span>Cliente:</span>
                  <span className="font-medium">{cliente.nombres} {cliente.apellidos}</span>
                </div>
                <div className="flex justify-between">
                  <span>Cédula/RUC:</span>
                  <span className="font-medium">{cliente.cedula_ruc}</span>
                </div>
                <div className="flex justify-between">
                  <span>Total:</span>
                  <span className="font-bold text-green-600">${calcularTotal().toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Productos:</span>
                  <span className="font-medium">{detalles.length} items</span>
                </div>
              </div>
            </div>

            <div className="text-sm text-gray-600">
              <p>¿Está seguro de que desea continuar con el registro de la venta?</p>
              <p className="mt-1 text-xs text-gray-500">
                Puede cancelar para revisar las advertencias antes de proceder.
              </p>
            </div>
          </div>

          <DialogFooter className="flex-col sm:flex-row gap-2">
            <Button
              variant="outline"
              onClick={handleCancelarConAdvertencias}
              className="w-full sm:w-auto"
            >
              Cancelar y Revisar
            </Button>
            <Button
              onClick={handleConfirmarConAdvertencias}
              className="bg-yellow-600 hover:bg-yellow-700 w-full sm:w-auto"
            >
              <Save className="w-4 h-4 mr-2" />
              Sí, Continuar con el Registro
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Información del Vendedor */}
      <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2 text-blue-800">
            <Store className="w-5 h-5" />
            Vendedor Actual
          </CardTitle>
          <CardDescription className="text-blue-600">
            Esta venta será registrada a nombre del siguiente vendedor
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-3 bg-white rounded-lg border border-blue-100">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-full">
                <User className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="font-bold text-gray-900">{usuarioActual.nombre}</p>
                <div className="flex gap-3 text-sm text-gray-600">
                  <span className="flex items-center gap-1">
                    <span className="font-medium">Email:</span> {usuarioActual.correo}
                  </span>
                </div>
              </div>
            </div>
            <div className="flex flex-col md:items-end">
              <Badge className="bg-blue-600 hover:bg-blue-700 text-white">
                ID Vendedor: {usuarioActual.id_usuario}
              </Badge>
              <p className="text-xs text-gray-500 mt-1">
                Ventas registradas por: {usuarioActual.nombre}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Resto del código permanece igual... */}
      {/* (El resto del componente es idéntico al que proporcionaste) */}
      
      {/* Información del Cliente */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <User className="w-5 h-5" />
              Información del Cliente
            </span>
            {descuentoAplicado && (
              <Badge className="bg-green-100 text-green-800 border-green-200 flex items-center gap-1">
                <BadgeCheck className="w-3 h-3" />
                <span>Empleado - Descuento {porcentajeDescuento}</span>
              </Badge>
            )}
          </CardTitle>
          <CardDescription>
            Busque un cliente existente o complete los datos para crear uno nuevo
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Búsqueda de cliente */}
          <div className="flex gap-2">
            <div className="flex-1">
              <Label htmlFor="buscar-cedula">Buscar por Cédula/RUC *</Label>
              <div className="flex gap-2 mt-1">
                <Input
                  id="buscar-cedula"
                  placeholder="Ingrese cédula o RUC (solo números)"
                  value={buscarCedula}
                  onChange={(e) => {
                    // Solo permitir números
                    const valor = e.target.value.replace(/[^\d]/g, '');
                    setBuscarCedula(valor);
                    // Limpiar búsqueda anterior si se modifica
                    if (clienteBusqueda) {
                      setClienteBusqueda(null);
                      setDescuentoAplicado(false);
                      setPorcentajeDescuento("");
                    }
                  }}
                  onKeyPress={(e) => {
                    if (e.key === "Enter") {
                      handleBuscarCliente();
                    }
                  }}
                  maxLength={13}
                />
                <Button
                  type="button"
                  onClick={handleBuscarCliente}
                  disabled={buscandoCliente || !buscarCedula.trim()}
                  variant="outline"
                >
                  <Search className="w-4 h-4 mr-2" />
                  {buscandoCliente ? "Buscando..." : "Buscar"}
                </Button>
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Solo números, 10 dígitos (cédula) o 13 dígitos (RUC)
              </p>
            </div>
          </div>

          {/* Validación especial vendedor = cliente */}
          {validacionEspecial && (
            <Alert className="bg-red-50 border-red-200">
              <AlertDescription className="flex items-center gap-2 text-red-800">
                <ShieldAlert className="w-4 h-4" />
                <span className="font-medium">{validacionEspecial}</span>
              </AlertDescription>
            </Alert>
          )}

          {/* Información del resultado de búsqueda */}
          {clienteBusqueda && (
            <Alert className={clienteBusqueda.es_empleado ? "bg-green-50 border-green-200" : "bg-blue-50 border-blue-200"}>
              <div className="flex items-start gap-3">
                {clienteBusqueda.es_empleado ? (
                  <div className="p-2 bg-green-100 rounded-full">
                    <User className="h-5 w-5 text-green-600" />
                  </div>
                ) : (
                  <div className="p-2 bg-blue-100 rounded-full">
                    <Building className="h-5 w-5 text-blue-600" />
                  </div>
                )}
                <AlertDescription className="flex-1">
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">
                        {clienteBusqueda.es_empleado ? "EMPLEADO ENCONTRADO" : "CLIENTE ENCONTRADO"}
                      </span>
                      {clienteBusqueda.es_empleado && (
                        <Badge variant="secondary" className="bg-green-100 text-green-800 border-green-200">
                          {clienteBusqueda.rol}
                        </Badge>
                      )}
                    </div>
                    <div className="text-sm">
                      {clienteBusqueda.datos_usuario?.nombre || clienteBusqueda.datos_cliente?.nombres} 
                      {clienteBusqueda.datos_cliente?.apellidos && ` ${clienteBusqueda.datos_cliente.apellidos}`}
                    </div>
                    {clienteBusqueda.es_empleado && clienteBusqueda.descuento_info && (
                      <div className="text-sm text-green-700">
                        Descuento aplicado: {clienteBusqueda.descuento_info.porcentaje_texto} 
                        (${formatPrecio(clienteBusqueda.descuento_info.monto)})
                      </div>
                    )}
                    <div className="text-xs text-gray-600 mt-1">
                      {clienteBusqueda.mensaje}
                    </div>
                  </div>
                </AlertDescription>
              </div>
            </Alert>
          )}

          {/* Datos del cliente */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="nombres">Nombres *</Label>
              <Input
                id="nombres"
                value={cliente.nombres}
                onChange={(e) => actualizarCliente("nombres", e.target.value)}
                placeholder="Nombres del cliente"
                required
                minLength={2}
              />
              <p className="text-xs text-gray-500 mt-1">Mínimo 2 caracteres</p>
            </div>
            <div>
              <Label htmlFor="apellidos">Apellidos</Label>
              <Input
                id="apellidos"
                value={cliente.apellidos || ""}
                onChange={(e) => actualizarCliente("apellidos", e.target.value)}
                placeholder="Apellidos del cliente"
              />
            </div>
            <div>
              <Label htmlFor="cedula_ruc">Cédula/RUC *</Label>
              <Input
                id="cedula_ruc"
                value={cliente.cedula_ruc}
                onChange={(e) => {
                  // Solo permitir números
                  const valor = e.target.value.replace(/[^\d]/g, '');
                  actualizarCliente("cedula_ruc", valor);
                }}
                placeholder="Cédula o RUC (solo números)"
                required
                maxLength={13}
              />
              <p className="text-xs text-gray-500 mt-1">
                {cliente.cedula_ruc.length === 10 ? "Cédula válida (10 dígitos)" : 
                 cliente.cedula_ruc.length === 13 ? "RUC válido (13 dígitos)" : 
                 "Ingrese 10 (cédula) o 13 (RUC) dígitos"}
              </p>
            </div>
            <div>
              <Label htmlFor="tipo_cliente">Tipo de Cliente</Label>
              <Select
                value={cliente.tipo_cliente || "persona"}
                onValueChange={(v: "persona" | "empresa") => actualizarCliente("tipo_cliente", v)}
              >
                <SelectTrigger id="tipo_cliente">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="persona">Persona</SelectItem>
                  <SelectItem value="empresa">Empresa</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="telefono">Teléfono</Label>
              <Input
                id="telefono"
                value={cliente.telefono || ""}
                onChange={(e) => actualizarCliente("telefono", e.target.value)}
                placeholder="Teléfono"
              />
              <p className="text-xs text-gray-500 mt-1">Ej: 0991234567</p>
            </div>
            <div>
              <Label htmlFor="correo">Correo</Label>
              <Input
                id="correo"
                type="email"
                value={cliente.correo || ""}
                onChange={(e) => actualizarCliente("correo", e.target.value)}
                placeholder="Correo electrónico"
              />
              <p className="text-xs text-gray-500 mt-1">Ej: cliente@email.com</p>
            </div>
            <div className="md:col-span-2">
              <Label htmlFor="direccion">Dirección</Label>
              <Input
                id="direccion"
                value={cliente.direccion || ""}
                onChange={(e) => actualizarCliente("direccion", e.target.value)}
                placeholder="Dirección"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Método de pago y observaciones */}
      <Card>
        <CardHeader>
          <CardTitle>Método de Pago y Observaciones</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="metodo_pago">Método de Pago *</Label>
            <Select
              value={metodoPago}
              onValueChange={(v: "efectivo" | "transferencia" | "tarjeta" | "mixto" | "credito") => setMetodoPago(v)}
            >
              <SelectTrigger id="metodo_pago" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="efectivo">Efectivo</SelectItem>
                <SelectItem value="transferencia">Transferencia</SelectItem>
                <SelectItem value="tarjeta">Tarjeta</SelectItem>
                <SelectItem value="mixto">Mixto</SelectItem>
                <SelectItem value="credito">Crédito</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Campos de crédito */}
          {metodoPago === "credito" && (
            <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg space-y-4">
              <h4 className="font-semibold text-yellow-900">
                Información de Crédito
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="numero_cuotas">Número de Cuotas * (1-36)</Label>
                  <Input
                    id="numero_cuotas"
                    type="number"
                    min="1"
                    max="36"
                    value={credito.numero_cuotas.toString()}
                    onChange={(e) => {
                      const cuotas = Math.min(Math.max(1, parseInt(e.target.value) || 1), 36);
                      actualizarCredito("numero_cuotas", cuotas);
                    }}
                  />
                </div>
                <div>
                  <Label htmlFor="fecha_vencimiento">Fecha Vencimiento Primera Cuota *</Label>
                  <Input
                    id="fecha_vencimiento"
                    type="date"
                    value={credito.fecha_vencimiento}
                    onChange={(e) => actualizarCredito("fecha_vencimiento", e.target.value)}
                    min={new Date().toISOString().split("T")[0]}
                    max={new Date(new Date().setFullYear(new Date().getFullYear() + 5)).toISOString().split("T")[0]}
                  />
                </div>
              </div>
              <div className="text-sm text-yellow-700">
                Monto por cuota: ${(calcularTotal() / (credito.numero_cuotas || 1)).toFixed(2)}
              </div>
            </div>
          )}

          <div>
            <Label htmlFor="observaciones">Observaciones</Label>
            <Textarea
              id="observaciones"
              value={observaciones}
              onChange={(e) => setObservaciones(e.target.value)}
              placeholder="Observaciones adicionales sobre la venta..."
              rows={3}
              maxLength={500}
            />
            <p className="text-xs text-gray-500 mt-1">
              {observaciones.length}/500 caracteres
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Sección de productos */}
      <Card>
        <CardHeader>
          <CardTitle>Productos</CardTitle>
          <CardDescription>Selecciona los productos vendidos</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Búsqueda Rápida de Productos */}
          <div className="space-y-3">
            <h3 className="text-sm font-medium text-gray-700">Búsqueda Rápida de Productos</h3>
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  id="buscar-producto"
                  placeholder="Buscar por nombre, marca, modelo..."
                  value={busquedaProducto}
                  onChange={(e) => setBusquedaProducto(e.target.value)}
                  className="pl-10"
                />
                {busquedaProducto && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="absolute right-1 top-1/2 transform -translate-y-1/2 h-6 w-6"
                    onClick={() => setBusquedaProducto("")}
                  >
                    <X className="h-3 w-3" />
                  </Button>
                )}
              </div>
              
              <Select value={filtroCategoria} onValueChange={setFiltroCategoria}>
                <SelectTrigger className="w-full sm:w-48">
                  <SelectValue placeholder="Todas las categorías" />
                </SelectTrigger>
                <SelectContent>
                  {categorias.map(cat => (
                    <SelectItem key={cat} value={cat}>
                      {cat === "todos" ? "Todas las categorías" : cat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Button
                onClick={() => agregarProducto()}
                variant="outline"
                disabled={productos.length === 0}
                className="whitespace-nowrap"
              >
                <Plus className="w-4 h-4 mr-2" /> Agregar Producto
              </Button>
            </div>

            {/* Resultados de búsqueda */}
            {busquedaProducto && productosFiltrados.length > 0 && (
              <div className="border border-gray-200 rounded-lg p-3 bg-gray-50 max-h-60 overflow-y-auto">
                <h4 className="font-medium text-sm mb-2 text-gray-800">
                  Resultados de búsqueda ({productosFiltrados.length})
                </h4>
                <div className="space-y-2">
                  {productosFiltrados.map(producto => (
                    <div
                      key={producto.id_producto}
                      className="flex items-center justify-between p-3 border border-gray-200 rounded-lg bg-white hover:bg-gray-50 cursor-pointer transition-colors"
                      onClick={() => agregarProductoRapido(producto)}
                    >
                      <div className="flex-1">
                        <div className="font-medium text-gray-900">{producto.nombre}</div>
                        <div className="text-xs text-gray-600 mt-1">
                          {producto.marca} {producto.modelo} 
                          {producto.categoria && ` • ${producto.categoria}`}
                        </div>
                        <div className="flex gap-2 mt-1">
                          <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">
                            ${formatPrecio(producto.precio)}
                          </span>
                          <span className={`text-xs px-2 py-1 rounded ${
                            producto.cantidad_disponible <= 0 ? "bg-red-100 text-red-800" :
                            producto.cantidad_disponible < 10 ? "bg-yellow-100 text-yellow-800" :
                            "bg-blue-100 text-blue-800"
                          }`}>
                            Stock: {producto.cantidad_disponible}
                          </span>
                        </div>
                      </div>
                      <Button size="sm" variant="ghost" className="ml-2">
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {productos.length === 0 ? (
            <Alert>
              <AlertDescription>
                No hay productos disponibles. Registra productos primero.
              </AlertDescription>
            </Alert>
          ) : (
            <>
              {/* Lista de productos agregados */}
              <div className="space-y-4">
                {detalles.map((detalle, i) => {
                  const producto = productos.find(p => p.id_producto === detalle.id_producto);
                  const stockSuficiente = producto && detalle.cantidad <= producto.cantidad_disponible;
                  
                  return (
                    <div
                      key={i}
                      className={`border rounded-lg p-4 shadow-sm ${
                        !stockSuficiente ? "border-red-200 bg-red-50" :
                        producto && producto.cantidad_disponible < 10 ? "border-yellow-200 bg-yellow-50" :
                        "border-gray-200 bg-white"
                      }`}
                    >
                      <div className="flex flex-col lg:flex-row lg:items-start gap-4">
                        {/* Producto */}
                        <div className="flex-1 min-w-0">
                          <Label className="block text-sm font-medium mb-2 text-gray-700">
                            Producto *
                          </Label>
                          <Select
                            value={detalle.id_producto === 0 ? "" : detalle.id_producto.toString()}
                            onValueChange={(v) => actualizarDetalle(i, "id_producto", v)}
                          >
                            <SelectTrigger className="w-full">
                              <SelectValue placeholder="Selecciona producto" />
                            </SelectTrigger>
                            <SelectContent>
                              {productos.map((prod) => (
                                <SelectItem 
                                  key={prod.id_producto} 
                                  value={prod.id_producto.toString()}
                                  disabled={prod.cantidad_disponible <= 0}
                                >
                                  <div className="flex flex-col">
                                    <span className="font-medium">{prod.nombre}</span>
                                    <div className="flex gap-2 mt-1">
                                      <span className="text-xs bg-gray-100 text-gray-700 px-1 rounded">
                                        {prod.marca}
                                      </span>
                                      <span className="text-xs bg-green-100 text-green-700 px-1 rounded">
                                        ${formatPrecio(prod.precio)}
                                      </span>
                                      <span className={`text-xs px-1 rounded ${
                                        prod.cantidad_disponible <= 0 ? "bg-red-100 text-red-700" :
                                        prod.cantidad_disponible < 10 ? "bg-yellow-100 text-yellow-700" :
                                        "bg-blue-100 text-blue-700"
                                      }`}>
                                        Stock: {prod.cantidad_disponible}
                                      </span>
                                    </div>
                                  </div>
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          
                          {/* Información del producto seleccionado */}
                          {detalle.producto && (
                            <div className="mt-3 p-3 bg-blue-50 rounded-lg border border-blue-200">
                              <div className="font-medium text-blue-900">{detalle.producto.nombre}</div>
                              <div className="text-sm text-blue-700 mt-1">
                                <span className="font-medium">Marca:</span> {detalle.producto.marca} • 
                                <span className="font-medium ml-2">Modelo:</span> {detalle.producto.modelo}
                              </div>
                              {detalle.producto.descripcion && (
                                <div className="text-xs text-blue-600 mt-1">
                                  <span className="font-medium">Desc:</span> {detalle.producto.descripcion}
                                </div>
                              )}
                            </div>
                          )}
                        </div>

                        {/* Controles */}
                        <div className="flex flex-col sm:flex-row gap-3 flex-wrap">
                          {/* Bodega */}
                          <div className="w-full sm:w-32">
                            <Label className="block text-sm font-medium mb-1 text-gray-700">
                              Bodega *
                            </Label>
                            <Select
                              value={detalle.id_bodega.toString()}
                              onValueChange={(v) => actualizarDetalle(i, "id_bodega", v)}
                            >
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {bodegas.map((bodega) => (
                                  <SelectItem key={bodega.id_bodega} value={bodega.id_bodega.toString()}>
                                    {bodega.nombre}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>

                          {/* Cantidad */}
                          <div className="w-full sm:w-24">
                            <Label className="block text-sm font-medium mb-1 text-gray-700">
                              Cantidad *
                            </Label>
                            <Input
                              id={`cantidad-${i}`}
                              type="number"
                              min="1"
                              max={producto?.cantidad_disponible || 9999}
                              value={detalle.cantidad.toString()}
                              onChange={(e: ChangeEvent<HTMLInputElement>) =>
                                actualizarDetalle(i, "cantidad", e.target.value)
                              }
                            />
                            {producto && (
                              <div className={`text-xs mt-1 ${
                                detalle.cantidad > producto.cantidad_disponible ? "text-red-600 font-medium" :
                                producto.cantidad_disponible < 10 ? "text-yellow-600" :
                                "text-gray-500"
                              }`}>
                                Stock: {producto.cantidad_disponible}
                                {detalle.cantidad > producto.cantidad_disponible && " (INSUFICIENTE)"}
                              </div>
                            )}
                          </div>

                          {/* Precio */}
                          <div className="w-full sm:w-32">
                            <Label className="block text-sm font-medium mb-1 text-gray-700">
                              Precio *
                            </Label>
                            <Input
                              id={`precio-${i}`}
                              type="number"
                              step="0.01"
                              min="0.01"
                              value={detalle.precio_unitario.toString()}
                              onChange={(e: ChangeEvent<HTMLInputElement>) =>
                                actualizarDetalle(i, "precio_unitario", e.target.value)
                              }
                            />
                            {producto && (
                              <div className="text-xs text-gray-500 mt-1">
                                Base: ${formatPrecio(producto.precio)}
                              </div>
                            )}
                          </div>

                          {/* Subtotal */}
                          <div className="w-full sm:w-28 flex flex-col justify-center">
                            <div className="font-semibold text-lg text-green-600">
                              ${formatPrecio(getNumeroSeguro(detalle.subtotal))}
                            </div>
                            <div className="text-sm text-gray-600">
                              {getNumeroSeguro(detalle.cantidad)} × ${formatPrecio(getNumeroSeguro(detalle.precio_unitario))}
                            </div>
                          </div>

                          {/* Eliminar */}
                          <div className="flex items-end">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => eliminarDetalle(i)}
                              className="text-red-500 hover:text-red-700 hover:bg-red-50"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}

                {detalles.length === 0 && (
                  <div className="text-center text-gray-500 py-8 border-2 border-dashed border-gray-300 rounded-lg">
                    <FileText className="w-12 h-12 mx-auto mb-2 opacity-50" />
                    <p className="text-lg font-medium text-gray-600">No hay productos agregados</p>
                    <p className="text-sm text-gray-500 mt-1">
                      Usa la búsqueda rápida o haz clic en "Agregar Producto" para comenzar
                    </p>
                  </div>
                )}
              </div>

              {/* Resumen de la venta con descuento */}
              {detalles.length > 0 && (
                <div className="mt-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-lg font-semibold text-gray-700">
                        Subtotal:
                      </span>
                      <span className="text-lg font-medium">
                        ${calcularSubtotal().toFixed(2)}
                      </span>
                    </div>

                    {descuentoAplicado && (
                      <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg border border-green-200">
                        <div className="flex items-center gap-2">
                          <BadgeCheck className="w-4 h-4 text-green-600" />
                          <span className="font-medium text-green-700">
                            Descuento ({clienteBusqueda?.rol}):
                          </span>
                          <Badge className="bg-green-100 text-green-800 border-green-200 text-xs">
                            {porcentajeDescuento}
                          </Badge>
                        </div>
                        <span className="font-bold text-green-700">
                          -${calcularDescuento().toFixed(2)}
                        </span>
                      </div>
                    )}

                    <div className="flex justify-between items-center pt-3 border-t border-gray-300">
                      <span className="text-xl font-bold text-gray-800">
                        Total:
                      </span>
                      <span className="text-3xl font-bold text-green-600">
                        ${calcularTotal().toFixed(2)}
                      </span>
                    </div>
                    
                    <div className="text-sm text-gray-600">
                      {detalles.length} producto(s) vendido(s)
                      {descuentoAplicado && ` • Descuento aplicado: ${porcentajeDescuento}`}
                      <br />
                      <span className="text-blue-600">
                        Vendedor: {usuarioActual.nombre}
                      </span>
                      {validacionEspecial && (
                        <div className="text-red-600 text-xs mt-1">
                          ⚠️ {validacionEspecial}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      {/* Advertencias */}
      {advertencias.length > 0 && (
        <Alert className="bg-yellow-50 border-yellow-200">
          <AlertDescription>
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-yellow-600 mt-0.5" />
              <div className="flex-1">
                <h4 className="font-medium text-yellow-800 mb-1">Advertencias:</h4>
                <ul className="pl-5 space-y-1 text-sm text-yellow-700">
                  {advertencias.slice(0, 5).map((adv, idx) => (
                    <li key={idx}>{adv}</li>
                  ))}
                  {advertencias.length > 5 && (
                    <li className="text-yellow-600 italic">
                      ...y {advertencias.length - 5} más
                    </li>
                  )}
                </ul>
                <p className="text-xs text-yellow-600 mt-2">
                  Puede continuar con el registro, pero revise estas advertencias.
                </p>
              </div>
            </div>
          </AlertDescription>
        </Alert>
      )}

      {/* Errores */}
      {errores.length > 0 && (
        <Alert variant="destructive">
          <AlertDescription>
            <div className="flex items-start gap-2">
              <ShieldAlert className="w-4 h-4 mt-0.5" />
              <div className="flex-1">
                <h4 className="font-medium mb-1">Errores de validación:</h4>
                <ul className="pl-5 space-y-1 text-sm">
                  {errores.map((err, idx) => (
                    <li key={idx}>{err}</li>
                  ))}
                </ul>
                <p className="text-xs mt-2">
                  Corrija estos errores antes de registrar la venta.
                </p>
              </div>
            </div>
          </AlertDescription>
        </Alert>
      )}

      {/* Botones de acción */}
      <div className="flex flex-col sm:flex-row justify-end gap-3 pt-4">
        <Button variant="outline" onClick={onCerrar} className="w-full sm:w-auto">
          Cancelar
        </Button>
        <Button
          onClick={handleRegistrar}
          className="bg-green-600 hover:bg-green-700 w-full sm:w-auto"
          disabled={isBotonesDeshabilitados()}
        >
          <Save className="w-4 h-4 mr-2" /> 
          {validacionEspecial ? "Validar Datos" : "Registrar Venta"}
        </Button>
      </div>
    </div>
  );
}
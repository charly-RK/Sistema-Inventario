// src/components/compras/FormCompras.tsx
import { useState, ChangeEvent, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Save, Trash2, ShoppingCart, AlertCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

import ToastService from "@/services/toast";


// Interfaces
interface Proveedor {
  id_proveedor: number;
  nombre: string;
  ruc: string;
}

interface Producto {
  id_producto: number;
  nombre: string;
  precio_actual: number;
}

interface DetalleCompra {
  id_producto: number;
  cantidad: number;
  precio_unitario: number;
  subtotal: number;
}

interface FormComprasProps {
  proveedores: Proveedor[];
  productos: Producto[];
  idUsuario: number;
  onRegistrar: (compra: {
    id_proveedor: number;
    id_usuario: number;
    detalles: DetalleCompra[];
  }) => void;
  onCerrar: () => void;
}

export default function FormCompras({
  proveedores,
  productos,
  idUsuario,
  onRegistrar,
  onCerrar,
}: FormComprasProps) {
  const [nuevaCompra, setNuevaCompra] = useState({
    id_proveedor: 0,
    id_usuario: idUsuario,
    detalles: [] as DetalleCompra[],
  });

  const [errores, setErrores] = useState<string[]>([]);

  // Sincronizar idUsuario si cambia
  useEffect(() => {
    console.log("[FORM] idUsuario recibido:", idUsuario);
    setNuevaCompra((prev) => ({ ...prev, id_usuario: idUsuario }));
  }, [idUsuario]);

  // Debug: Ver datos recibidos
  useEffect(() => {
    console.log("[FORM] Proveedores recibidos:", proveedores);
    console.log("[FORM] Cantidad de proveedores:", proveedores?.length || 0);
    console.log("[FORM] Productos recibidos:", productos);
    console.log("[FORM] Cantidad de productos:", productos?.length || 0);
  }, [proveedores, productos]);

  // Agregar un producto vacío
  const agregarProducto = () => {
    console.log("[FORM] Agregando nuevo producto");
    console.log("[FORM] Productos disponibles al agregar:", productos?.length || 0);
    setNuevaCompra((prev) => {
      const nuevaCompraActualizada = {
        ...prev,
        detalles: [
          ...prev.detalles,
          { id_producto: 0, cantidad: 1, precio_unitario: 0, subtotal: 0 },
        ],
      };
      console.log("[FORM] Nueva compra después de agregar:", nuevaCompraActualizada);
      return nuevaCompraActualizada;
    });
  };

  // Actualizar detalle de un producto
  const actualizarDetalle = (index: number, campo: string, valor: any) => {
    console.log(`[FORM] Actualizando detalle [${index}] - ${campo}:`, valor);
    
    setNuevaCompra((prev) => {
      const nuevosDetalles = [...prev.detalles];
      nuevosDetalles[index] = { ...nuevosDetalles[index], [campo]: valor };

      // Si cambió el producto, actualizar precio unitario automáticamente
      if (campo === "id_producto") {
        const prod = productos.find((p) => p.id_producto === valor);
        console.log("[FORM] Producto encontrado:", prod);
        if (prod) {
          const precioActual = prod.precio_actual || 0;
          nuevosDetalles[index].precio_unitario = precioActual;
          // Recalcular subtotal inmediatamente
          nuevosDetalles[index].subtotal =
            nuevosDetalles[index].cantidad * precioActual;
        }
      }

      // Calcular subtotal si cambia cantidad o precio
      if (campo === "cantidad" || campo === "precio_unitario") {
        const cantidad = nuevosDetalles[index].cantidad;
        const precio = nuevosDetalles[index].precio_unitario;
        nuevosDetalles[index].subtotal = cantidad * precio;
        console.log(`[FORM] Subtotal calculado: ${cantidad} x ${precio} = ${nuevosDetalles[index].subtotal}`);
      }

      return { ...prev, detalles: nuevosDetalles };
    });
  };

  // Eliminar un producto del detalle
  const eliminarDetalle = (index: number) => {
    console.log("[FORM] Eliminando detalle en índice:", index);
    setNuevaCompra((prev) => ({
      ...prev,
      detalles: prev.detalles.filter((_, i) => i !== index),
    }));
  };

  // Calcular total de la compra
  const calcularTotal = () => {
    const total = nuevaCompra.detalles.reduce((t, d) => t + (d.subtotal || 0), 0);
    return total;
  };

  // Validar formulario
  const validarFormulario = (): boolean => {
    const erroresTemp: string[] = [];

    // Validar proveedor
    if (!nuevaCompra.id_proveedor || nuevaCompra.id_proveedor === 0) {
      erroresTemp.push("Debe seleccionar un proveedor");
    }

    // Validar que haya productos
    if (nuevaCompra.detalles.length === 0) {
      erroresTemp.push("Debe agregar al menos un producto");
    }

    // Validar cada detalle
    nuevaCompra.detalles.forEach((detalle, index) => {
      if (!detalle.id_producto || detalle.id_producto === 0) {
        erroresTemp.push(`Producto ${index + 1}: Debe seleccionar un producto`);
      }
      if (!detalle.cantidad || detalle.cantidad <= 0) {
        erroresTemp.push(`Producto ${index + 1}: La cantidad debe ser mayor a 0`);
      }
      if (!detalle.precio_unitario || detalle.precio_unitario <= 0) {
        erroresTemp.push(`Producto ${index + 1}: El precio debe ser mayor a 0`);
      }
    });

    setErrores(erroresTemp);
    return erroresTemp.length === 0;
  };

// Registrar la compra
const handleRegistrar = () => {
  console.log("[FORM] Intentando registrar compra:", nuevaCompra);

  const esValido = validarFormulario();
  if (!esValido) {
    // Los errores ya se guardan en el estado 'errores'
    // No usamos toast aquí
    return;
  }

  // Limpiar datos antes de enviar (asegurar que sean números válidos)
  const compraLimpia = {
    id_proveedor: Number(nuevaCompra.id_proveedor),
    id_usuario: Number(nuevaCompra.id_usuario),
    detalles: nuevaCompra.detalles.map(detalle => ({
      id_producto: Number(detalle.id_producto),
      cantidad: Number(detalle.cantidad),
      precio_unitario: Number(detalle.precio_unitario),
      subtotal: Number(detalle.subtotal)
    }))
  };

  console.log("[FORM] Datos limpios a enviar:", compraLimpia);
  onRegistrar(compraLimpia);

  // Mostrar mensaje de éxito solo con toast
  ToastService.confirm("Compra registrada correctamente");

  // Limpiar formulario y errores
  setNuevaCompra({
    id_proveedor: 0,
    id_usuario: idUsuario,
    detalles: [],
  });
  setErrores([]);
};

return (
  <div className="space-y-6 p-4">
  
    {/* Selección de Proveedor */}
    <Card>
      <CardHeader>
        <CardTitle>Información del Proveedor</CardTitle>
        <CardDescription>
          Selecciona el proveedor de la compra
        </CardDescription>
      </CardHeader>
      <CardContent>
        {proveedores.length === 0 ? (
          <Alert>
            <AlertDescription>
              No hay proveedores disponibles. Por favor, registra proveedores primero.
            </AlertDescription>
          </Alert>
        ) : (
          <Select
            value={nuevaCompra.id_proveedor === 0 ? "" : nuevaCompra.id_proveedor.toString()}
            onValueChange={(v) => setNuevaCompra((prev) => ({ ...prev, id_proveedor: parseInt(v) }))}
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Selecciona un proveedor" />
            </SelectTrigger>
            <SelectContent>
              {proveedores.map((p) => (
                <SelectItem key={p.id_proveedor} value={p.id_proveedor.toString()}>
                  {p.nombre} - RUC: {p.ruc}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </CardContent>
    </Card>

    {/* Usuario */}
    <Card>
      <CardHeader>
        <CardTitle>Usuario Responsable</CardTitle>
      </CardHeader>
      <CardContent>
        <Input
          id="usuario-responsable"
          value={`Usuario ID: ${idUsuario}`}
          disabled
          className="w-full bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-gray-100 font-semibold"
        />
      </CardContent>
    </Card>

    {/* Productos */}
    <Card>
      <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-4 gap-2">
        <div className="space-y-1">
          <CardTitle>Productos</CardTitle>
          <CardDescription>Agrega los productos de la compra</CardDescription>
        </div>
        <Button 
          onClick={agregarProducto} 
          variant="outline"
          disabled={productos.length === 0}
        >
          <Plus className="w-4 h-4 mr-2" /> Agregar Producto
        </Button>
      </CardHeader>
      <CardContent>
        {productos.length === 0 ? (
          <Alert>
            <AlertDescription>
              No hay productos disponibles. Por favor, registra productos primero.
            </AlertDescription>
          </Alert>
        ) : (
          <>
            {nuevaCompra.detalles.map((detalle, i) => (
              <div 
                key={i} 
                className="flex flex-col md:flex-row gap-2 items-start md:items-center border p-3 rounded-lg mb-3 bg-gray-50 dark:bg-gray-800"
              >
                {/* Producto */}
                <div className="flex-1 min-w-[200px] w-full">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Producto
                  </label>
                  <Select
                    value={detalle.id_producto === 0 ? "" : detalle.id_producto.toString()}
                    onValueChange={(v) => actualizarDetalle(i, "id_producto", parseInt(v))}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Selecciona producto" />
                    </SelectTrigger>
                    <SelectContent>
                      {productos.map((prod) => (
                        <SelectItem key={prod.id_producto} value={prod.id_producto.toString()}>
                          {prod.nombre} - ${(prod.precio_actual || 0).toFixed(2)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Cantidad */}
                <div className="w-full md:w-24">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Cantidad
                  </label>
                  <Input
                    id={`cantidad-${i}`}
                    type="number"
                    min="1"
                    placeholder="Cant."
                    value={detalle.cantidad.toString()}
                    onChange={(e: ChangeEvent<HTMLInputElement>) =>
                      actualizarDetalle(i, "cantidad", parseInt(e.target.value) || 1)
                    }
                  />
                </div>

                {/* Precio */}
                <div className="w-full md:w-32">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Precio
                  </label>
                  <Input
                    id={`precio-${i}`}
                    type="number"
                    step="0.01"
                    min="0.01"
                    placeholder="Precio"
                    value={detalle.precio_unitario.toString()}
                    onChange={(e: ChangeEvent<HTMLInputElement>) =>
                      actualizarDetalle(i, "precio_unitario", parseFloat(e.target.value) || 0)
                    }
                  />
                </div>

                <div className="w-full md:w-28 text-right">
                  <span className="font-semibold text-lg">
                    ${detalle.subtotal.toFixed(2)}
                  </span>
                </div>

                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => eliminarDetalle(i)}
                  className="text-red-500 hover:text-red-700 hover:bg-red-50 mt-2 md:mt-0"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            ))}

            {nuevaCompra.detalles.length === 0 && (
              <div className="text-center text-gray-500 py-8">
                <ShoppingCart className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p>No hay productos agregados</p>
                <p className="text-sm">Haz clic en "Agregar Producto" para comenzar</p>
              </div>
            )}

            {nuevaCompra.detalles.length > 0 && (
              <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center">
                  <span className="text-lg font-semibold text-gray-700">Total de la Compra:</span>
                  <span className="text-3xl font-bold text-blue-600 mt-2 sm:mt-0">
                    ${calcularTotal().toFixed(2)}
                  </span>
                </div>
                <div className="text-sm text-gray-600 mt-1">
                  {nuevaCompra.detalles.length} producto(s) agregado(s)
                </div>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>

    {/* Mostrar errores de validación */}
    {errores.length > 0 && (
      <Alert variant="destructive">
        <AlertDescription>
          <ul className="pl-5 space-y-1">
            {errores.map((err, idx) => (
              <li key={idx}>{err}</li>
            ))}
          </ul>
        </AlertDescription>
      </Alert>
    )}

    {/* Botones */}
    <div className="flex flex-col sm:flex-row justify-end gap-3 pt-4">
      <Button variant="outline" onClick={onCerrar} className="w-full sm:w-auto">
        Cancelar
      </Button>
      <Button
        onClick={handleRegistrar}
        className="bg-blue-600 hover:bg-blue-700 w-full sm:w-auto"
        disabled={productos.length === 0 || proveedores.length === 0}
      >
        <Save className="w-4 h-4 mr-2" /> Registrar Compra
      </Button>
    </div>
  </div>
);

}
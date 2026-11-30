import { X, Trash2, Plus, Minus, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useCarrito } from "@/context/CarritoContext";
import { Badge } from "@/components/ui/badge";
import { useEffect } from "react";

interface CartDrawerProps {
  open: boolean;
  onOpenChange: (value: boolean) => void;
}

export function CartDrawer({ open, onOpenChange }: CartDrawerProps) {
  const { 
    items, 
    totalPrecio, 
    eliminarDelCarrito, 
    limpiarCarrito, 
    actualizarCantidad 
  } = useCarrito();

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && open) {
        onOpenChange(false);
      }
    };
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [open, onOpenChange]);

  const handleQuantityChange = (id: number, nuevaCantidad: number) => {
    if (nuevaCantidad < 1) return;
    actualizarCantidad(id, nuevaCantidad);
  };

  const totalItems = items.reduce((sum, item) => sum + item.cantidad, 0);

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
          onClick={() => onOpenChange(false)}
        />
      )}

      <div
        className={`fixed top-0 right-0 w-96 bg-white shadow-xl h-full z-50 flex flex-col transform transition-all duration-300 ease-in-out ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <ShoppingCart className="h-6 w-6 text-primary" />
            <h2 className="text-xl font-bold text-gray-900">Tu Carrito</h2>
            {items.length > 0 && (
              <Badge variant="secondary" className="px-2 py-1">
                {totalItems} {totalItems === 1 ? "item" : "items"}
              </Badge>
            )}
          </div>
          <button
            onClick={() => onOpenChange(false)}
            className="p-2 hover:bg-gray-100 rounded-lg"
          >
            <X className="h-5 w-5 text-gray-600" />
          </button>
        </div>

        {/* Contenido scrollable */}
        <div className="flex-1 overflow-y-auto p-6">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <ShoppingCart className="h-16 w-16 text-gray-300 mb-4" />
              <p className="text-gray-500 text-lg font-medium mb-2">
                Tu carrito está vacío
              </p>
              <p className="text-gray-400 text-sm">
                Agrega algunos productos para comenzar
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {items.map((item) => (
                <div
                  key={item.id_producto}
                  className="flex items-center gap-4 bg-white border border-gray-200 rounded-xl p-4 hover:shadow-sm"
                >
                  <img
                    src={
                      item.imagenes?.[0]?.url
                        ? item.imagenes[0].url.startsWith("http")
                          ? item.imagenes[0].url
                          : `http://localhost:5000${item.imagenes[0].url}`
                        : item.foto_url || "/placeholder.png"
                    }
                    alt={item.nombre}
                    className="w-16 h-16 object-cover rounded-lg"
                  />

                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-semibold text-gray-900 truncate">
                      {item.nombre}
                    </h3>
                    <p className="text-lg font-bold text-green-600 mt-1">
                      ${(item.salePrice || item.precio).toFixed(2)}
                    </p>

                    <div className="flex items-center gap-3 mt-2">
                      <button
                        onClick={() =>
                          handleQuantityChange(item.id_producto, item.cantidad - 1)
                        }
                        className="w-8 h-8 flex items-center justify-center border border-gray-300 rounded-lg hover:bg-gray-50"
                        disabled={item.cantidad <= 1}
                      >
                        <Minus className="w-3 h-3 text-gray-600" />
                      </button>

                      <span className="text-sm font-medium w-8 text-center">
                        {item.cantidad}
                      </span>

                      <button
                        onClick={() =>
                          handleQuantityChange(item.id_producto, item.cantidad + 1)
                        }
                        className="w-8 h-8 flex items-center justify-center border border-gray-300 rounded-lg hover:bg-gray-50"
                      >
                        <Plus className="w-3 h-3 text-gray-600" />
                      </button>
                    </div>
                  </div>

                  <button
                    onClick={() => eliminarDelCarrito(item.id_producto)}
                    className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg"
                    title="Eliminar producto"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer fijo */}
        {items.length > 0 && (
          <div className="p-6 border-t border-gray-100 bg-gray-50 flex-shrink-0">
            <div className="space-y-4">
              <Separator />
              <div className="flex justify-between items-center">
                <span className="text-lg font-semibold text-gray-900">Total:</span>
                <span className="text-2xl font-bold text-green-600">
                  ${totalPrecio.toFixed(2)}
                </span>
              </div>

              <div className="flex gap-3">
                <Button
                  variant="outline"
                  className="flex-1 border-gray-300 hover:bg-gray-50"
                  onClick={limpiarCarrito}
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Vaciar Todo
                </Button>

                <Button
                  className="flex-1 bg-green-600 hover:bg-green-700 text-white font-semibold"
                  size="lg"
                >
                  Finalizar Compra
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

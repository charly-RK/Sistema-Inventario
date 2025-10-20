// components/productos/ver-producto.tsx
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"

interface VerProductoProps {
  open: boolean
  onOpenChange: (val: boolean) => void
  producto: any | null
}

export default function VerProducto({ open, onOpenChange, producto }: VerProductoProps) {
  if (!producto) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-gray-800 text-center border-b pb-4">
            Detalles del Producto
          </DialogTitle>
        </DialogHeader>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 p-2">
          {/* Sección de Imagen */}
          <div className="space-y-4">
            <div className="relative aspect-square rounded-2xl overflow-hidden border-2 border-gray-200 bg-gray-50">
              <img
                src={
                  producto?.imagenes?.[0]?.url
                    ? producto.imagenes[0].url.startsWith("http")
                      ? producto.imagenes[0].url
                      : `http://localhost:5000${producto.imagenes[0].url}`
                    : "/placeholder.png"
                }
                alt={producto.nombre}
                className="w-full h-full object-cover transition-transform hover:scale-105"
              />
            </div>
            
            {/* Miniaturas de imágenes adicionales (si existen) */}
            {producto.imagenes && producto.imagenes.length > 1 && (
              <div className="flex gap-2 overflow-x-auto py-2">
                {producto.imagenes.slice(1).map((imagen: any, index: number) => (
                  <img
                    key={index}
                    src={imagen.url.startsWith("http") ? imagen.url : `http://localhost:5000${imagen.url}`}
                    alt={`${producto.nombre} ${index + 2}`}
                    className="w-16 h-16 object-cover rounded-lg border cursor-pointer hover:border-primary transition-colors"
                  />
                ))}
              </div>
            )}
          </div>

          {/* Sección de Información */}
          <div className="space-y-6">
            {/* Header del Producto */}
            <div className="space-y-3">
              <h1 className="text-3xl font-bold text-gray-900">{producto.nombre}</h1>
              <div className="flex items-center gap-3">
                <Badge variant="secondary" className="text-sm px-3 py-1">
                  {producto.categoria_nombre}
                </Badge>
                <Badge
                  className={`
                    text-sm px-3 py-1 font-medium
                    ${producto.estado.toLowerCase().includes("exhib")
                      ? "bg-blue-100 text-blue-800 border-blue-200"
                      : producto.estado.toLowerCase().includes("bodega")
                        ? "bg-green-100 text-green-800 border-green-200"
                        : "bg-gray-100 text-gray-800 border-gray-200"
                    }
                  `}
                >
                  {producto.estado}
                </Badge>
              </div>
            </div>

            <Separator />

            {/* Información Principal */}
            <Card className="bg-gradient-to-br from-gray-50 to-white border-gray-200">
              <CardContent className="p-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="space-y-1">
                    <p className="text-gray-500 font-medium">Marca</p>
                    <p className="text-gray-900 font-semibold">{producto.marca}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-gray-500 font-medium">Modelo</p>
                    <p className="text-gray-900 font-semibold">{producto.modelo}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-gray-500 font-medium">Precio</p>
                    <p className="text-2xl font-bold text-green-600">${producto.precio}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-gray-500 font-medium">Stock Disponible</p>
                    <div className="flex items-center gap-2">
                      <p className="text-xl font-bold text-gray-900">{producto.cantidad_disponible}</p>
                      <span className="text-gray-500">unidades</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Descripción */}
            <Card className="border-gray-200">
              <CardContent className="p-4">
                <h3 className="font-semibold text-gray-800 mb-3 text-lg">Descripción</h3>
                <p className="text-gray-600 leading-relaxed text-sm">
                  {producto.descripcion || "No hay descripción disponible para este producto."}
                </p>
              </CardContent>
            </Card>

            {/* Información Adicional */}
            <Card className="border-gray-200">
              <CardContent className="p-4">
                <h3 className="font-semibold text-gray-800 mb-3 text-lg">Información Adicional</h3>
                <div className="grid grid-cols-1 gap-2 text-sm">
                  <div className="flex justify-between py-2 border-b border-gray-100">
                    <span className="text-gray-500">SKU</span>
                    <span className="font-medium text-gray-900">{producto.sku || "N/A"}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-gray-100">
                    <span className="text-gray-500">Código de Barras</span>
                    <span className="font-medium text-gray-900">{producto.codigo_barras || "N/A"}</span>
                  </div>
                  <div className="flex justify-between py-2">
                    <span className="text-gray-500">Fecha de Creación</span>
                    <span className="font-medium text-gray-900">
                      {producto.fecha_creacion ? new Date(producto.fecha_creacion).toLocaleString("es-EC") : "N/A"}

                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
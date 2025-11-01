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
          <DialogTitle
            className="text-2xl font-bold text-center border-b pb-4"
            style={{ color: "hsl(var(--foreground))" }}
          >
            Detalles del Producto
          </DialogTitle>
        </DialogHeader>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 p-2">
          {/* Sección de Imagen */}
          <div className="space-y-4">
            <div
              className="relative aspect-square rounded-2xl overflow-hidden border-2"
              style={{
                borderColor: "hsl(var(--border))",
                backgroundColor: "hsl(var(--card))",
              }}
            >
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
            
            {/* Miniaturas */}
            {producto.imagenes && producto.imagenes.length > 1 && (
              <div className="flex gap-2 overflow-x-auto py-2">
                {producto.imagenes.slice(1).map((imagen: any, index: number) => (
                  <img
                    key={index}
                    src={imagen.url.startsWith("http") ? imagen.url : `http://localhost:5000${imagen.url}`}
                    alt={`${producto.nombre} ${index + 2}`}
                    className="w-16 h-16 object-cover rounded-lg border cursor-pointer transition-colors"
                    style={{
                      borderColor: "hsl(var(--border))",
                    }}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Sección de Información */}
          <div className="space-y-6">
            {/* Header del Producto */}
            <div className="space-y-3">
              <h1
                className="text-3xl font-bold"
                style={{ color: "hsl(var(--foreground))" }}
              >
                {producto.nombre}
              </h1>
              <div className="flex items-center gap-3">
                <Badge
                  variant="secondary"
                  className="text-sm px-3 py-1"
                  style={{
                    color: "hsl(var(--secondary-foreground))",
                    backgroundColor: "hsl(var(--secondary))",
                  }}
                >
                  {producto.categoria_nombre}
                </Badge>
                <Badge
                  className={`text-sm px-3 py-1 font-medium`}
                  style={{
                    color:
                      producto.estado.toLowerCase().includes("exhib")
                        ? "hsl(var(--primary-foreground))"
                        : producto.estado.toLowerCase().includes("bodega")
                          ? "hsl(var(--secondary-foreground))"
                          : "hsl(var(--muted-foreground))",
                    backgroundColor:
                      producto.estado.toLowerCase().includes("exhib")
                        ? "hsl(var(--primary))"
                        : producto.estado.toLowerCase().includes("bodega")
                          ? "hsl(var(--success-light))"
                          : "hsl(var(--muted))",
                    borderColor:
                      producto.estado.toLowerCase().includes("exhib")
                        ? "hsl(var(--primary))"
                        : producto.estado.toLowerCase().includes("bodega")
                          ? "hsl(var(--success))"
                          : "hsl(var(--border))",
                  }}
                >
                  {producto.estado}
                </Badge>
              </div>
            </div>

            <Separator />

            {/* Información Principal */}
            <Card
              className="border"
              style={{
                borderColor: "hsl(var(--border))",
                backgroundColor: "hsl(var(--card))",
                color: "hsl(var(--card-foreground))",
              }}
            >
              <CardContent className="p-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="space-y-1">
                    <p style={{ color: "hsl(var(--muted-foreground))" }} className="font-medium">Marca</p>
                    <p style={{ color: "hsl(var(--foreground))" }} className="font-semibold">{producto.marca}</p>
                  </div>
                  <div className="space-y-1">
                    <p style={{ color: "hsl(var(--muted-foreground))" }} className="font-medium">Modelo</p>
                    <p style={{ color: "hsl(var(--foreground))" }} className="font-semibold">{producto.modelo}</p>
                  </div>
                  <div className="space-y-1">
                    <p style={{ color: "hsl(var(--muted-foreground))" }} className="font-medium">Precio</p>
                    <p style={{ color: "hsl(var(--success))" }} className="text-2xl font-bold">${producto.precio}</p>
                  </div>
                  <div className="space-y-1">
                    <p style={{ color: "hsl(var(--muted-foreground))" }} className="font-medium">Stock Disponible</p>
                    <div className="flex items-center gap-2">
                      <p style={{ color: "hsl(var(--foreground))" }} className="text-xl font-bold">{producto.cantidad_disponible}</p>
                      <span style={{ color: "hsl(var(--muted-foreground))" }}>unidades</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Descripción */}
            <Card className="border" style={{ borderColor: "hsl(var(--border))", backgroundColor: "hsl(var(--card))", color: "hsl(var(--card-foreground))" }}>
              <CardContent className="p-4">
                <h3 style={{ color: "hsl(var(--foreground))" }} className="font-semibold mb-3 text-lg">Descripción</h3>
                <p style={{ color: "hsl(var(--muted-foreground))" }} className="leading-relaxed text-sm">
                  {producto.descripcion || "No hay descripción disponible para este producto."}
                </p>
              </CardContent>
            </Card>

            {/* Información Adicional */}
            <Card className="border" style={{ borderColor: "hsl(var(--border))", backgroundColor: "hsl(var(--card))", color: "hsl(var(--card-foreground))" }}>
              <CardContent className="p-4">
                <h3 style={{ color: "hsl(var(--foreground))" }} className="font-semibold mb-3 text-lg">Información Adicional</h3>
                <div className="grid grid-cols-1 gap-2 text-sm">
                  <div className="flex justify-between py-2 border-b" style={{ borderColor: "hsl(var(--border))" }}>
                    <span style={{ color: "hsl(var(--muted-foreground))" }}>SKU</span>
                    <span style={{ color: "hsl(var(--foreground))" }} className="font-medium">{producto.sku || "N/A"}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b" style={{ borderColor: "hsl(var(--border))" }}>
                    <span style={{ color: "hsl(var(--muted-foreground))" }}>Código de Barras</span>
                    <span style={{ color: "hsl(var(--foreground))" }} className="font-medium">{producto.codigo_barras || "N/A"}</span>
                  </div>
                  <div className="flex justify-between py-2">
                    <span style={{ color: "hsl(var(--muted-foreground))" }}>Fecha de Creación</span>
                    <span style={{ color: "hsl(var(--foreground))" }} className="font-medium">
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

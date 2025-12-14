// components/productos/ver-producto.tsx
import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { type Producto } from "@/services/productos"
import { obtenerImagenPrincipal, formatearPrecio, tieneStockBajo, obtenerCategoriaPrincipal, obtenerProveedorPrincipal } from "@/services/productos"

interface VerProductoProps {
  open: boolean
  onOpenChange: (val: boolean) => void
  producto: Producto | null
}

export default function VerProducto({ open, onOpenChange, producto }: VerProductoProps) {
  const [imagenSeleccionada, setImagenSeleccionada] = useState<string>("");

  useEffect(() => {
    if (producto) {
      const imagenPrincipal = obtenerImagenPrincipal(producto);
      setImagenSeleccionada(imagenPrincipal);
    }
  }, [producto]);

  if (!producto) return null

  const categoriaPrincipal = obtenerCategoriaPrincipal(producto);
  const proveedorPrincipal = obtenerProveedorPrincipal(producto);
  const stockBajo = tieneStockBajo(producto);

  const getStockBadgeVariant = () => {
    const cantidad = producto.cantidad_disponible;
    const stockMinimo = producto.stock_minimo || 10;

    if (cantidad === 0) return "destructive";
    if (cantidad <= stockMinimo) return "destructive";
    if (cantidad <= stockMinimo * 2) return "outline";
    return "default";
  };

  const getStockBadgeText = () => {
    const cantidad = producto.cantidad_disponible;
    const stockMinimo = producto.stock_minimo || 10;

    if (cantidad === 0) return "Agotado";
    if (cantidad <= stockMinimo) return "Bajo Stock";
    if (cantidad <= stockMinimo * 2) return "Stock Medio";
    return "Stock Alto";
  };

  const getStockBadgeClass = () => {
    const cantidad = producto.cantidad_disponible;
    const stockMinimo = producto.stock_minimo || 10;

    if (cantidad <= stockMinimo * 2 && cantidad > stockMinimo) {
      return "bg-orange-500 text-white";
    }
    return "";
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-center border-b pb-4">
            Detalles del Producto
          </DialogTitle>
        </DialogHeader>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 p-2">
          {/* Sección de Imagen */}
          <div className="space-y-4">
            <div className="relative aspect-square rounded-2xl overflow-hidden border-2 border-border bg-card">
              <img
                src={imagenSeleccionada}
                alt={producto.nombre}
                className="w-full h-full object-cover transition-transform hover:scale-105"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = '/placeholder-product.jpg';
                }}
              />
            </div>
            
            {/* Miniaturas */}
            {producto.imagenes && producto.imagenes.length > 0 && (
              <div className="flex gap-2 overflow-x-auto py-2">
                {producto.imagenes.map((imagen, index) => {
                  const src = imagen.url.startsWith("http")
                    ? imagen.url
                    : `http://localhost:5000${imagen.url}`;
                  return (
                    <img
                      key={imagen.id_imagen}
                      src={src}
                      alt={`${producto.nombre} ${index + 1}`}
                      className={`w-16 h-16 object-cover rounded-lg border cursor-pointer transition-colors
                        ${imagenSeleccionada === src ? "border-primary" : "border-gray-300"}`}
                      onClick={() => setImagenSeleccionada(src)}
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = '/placeholder-product.jpg';
                      }}
                    />
                  )
                })}
              </div>
            )}
          </div>

          {/* Sección de Información */}
          <div className="space-y-6">
            {/* Header del Producto */}
            <div className="space-y-3">
              <h1 className="text-3xl font-bold text-foreground">
                {producto.nombre}
              </h1>
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="secondary" className="text-sm px-3 py-1">
                  {categoriaPrincipal}
                </Badge>
                
                {proveedorPrincipal !== 'Sin proveedor' && (
                  <Badge variant="outline" className="text-sm px-3 py-1">
                    {proveedorPrincipal}
                  </Badge>
                )}
                
                <Badge 
                  variant={getStockBadgeVariant()} 
                  className={`text-sm px-3 py-1 font-medium ${getStockBadgeClass()}`}
                >
                  {getStockBadgeText()}
                </Badge>
              </div>
            </div>

            <Separator />

            {/* Información Principal */}
            <Card className="border border-border bg-card text-card-foreground">
              <CardContent className="p-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="space-y-1">
                    <p className="text-muted-foreground font-medium">Marca</p>
                    <p className="text-foreground font-semibold">{producto.marca}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-muted-foreground font-medium">Modelo</p>
                    <p className="text-foreground font-semibold">{producto.modelo}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-muted-foreground font-medium">Precio</p>
                    <p className="text-2xl font-bold text-green-600">
                      {formatearPrecio(producto.precio)}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-muted-foreground font-medium">Stock Disponible</p>
                    <div className="flex items-center gap-2">
                      <p className="text-xl font-bold text-foreground">
                        {producto.cantidad_disponible}
                      </p>
                      <span className="text-muted-foreground">unidades</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Stock Mínimo y Proveedores */}
            <Card className="border border-border bg-card text-card-foreground">
              <CardContent className="p-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="space-y-1">
                    <p className="text-muted-foreground font-medium">Stock Mínimo</p>
                    <p className="text-foreground font-semibold">
                      {producto.stock_minimo || 10} unidades
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-muted-foreground font-medium">Estado</p>
                    <p className={`font-semibold ${stockBajo ? 'text-red-500' : 'text-green-500'}`}>
                      {stockBajo ? 'Necesita reposición' : 'Stock adecuado'}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Información de Proveedores */}
            {producto.proveedores && producto.proveedores.length > 0 && (
              <Card className="border border-border bg-card text-card-foreground">
                <CardContent className="p-4">
                  <h3 className="font-semibold mb-3 text-lg text-foreground">Proveedores</h3>
                  <div className="space-y-2">
                    {producto.proveedores.map((proveedor, index) => (
                      <div key={index} className="flex justify-between items-center py-2 border-b border-border last:border-b-0">
                        <div>
                          <p className="font-medium text-foreground">{proveedor.nombre}</p>
                          {proveedor.codigo_proveedor && (
                            <p className="text-sm text-muted-foreground">
                              Código: {proveedor.codigo_proveedor}
                            </p>
                          )}
                        </div>
                        {proveedor.precio_compra && (
                          <p className="text-sm font-medium text-blue-600">
                            Compra: {formatearPrecio(proveedor.precio_compra)}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Descripción */}
            <Card className="border border-border bg-card text-card-foreground">
              <CardContent className="p-4">
                <h3 className="font-semibold mb-3 text-lg text-foreground">Descripción</h3>
                <p className="leading-relaxed text-sm text-muted-foreground">
                  {producto.descripcion || "No hay descripción disponible para este producto."}
                </p>
              </CardContent>
            </Card>

            {/* Información Adicional */}
            <Card className="border border-border bg-card text-card-foreground">
              <CardContent className="p-4">
                <h3 className="font-semibold mb-3 text-lg text-foreground">Información Adicional</h3>
                <div className="grid grid-cols-1 gap-2 text-sm">
                  <div className="flex justify-between py-2 border-b border-border">
                    <span className="text-muted-foreground">ID del Producto</span>
                    <span className="text-foreground font-medium">{producto.id_producto}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-border">
                    <span className="text-muted-foreground">Fecha de Creación</span>
                    <span className="text-foreground font-medium">
                      {producto.fecha_creacion ? new Date(producto.fecha_creacion).toLocaleString("es-ES") : "N/A"}
                    </span>
                  </div>
                  <div className="flex justify-between py-2">
                    <span className="text-muted-foreground">Última Actualización</span>
                    <span className="text-foreground font-medium">
                      {producto.fecha_actualizacion ? new Date(producto.fecha_actualizacion).toLocaleString("es-ES") : "N/A"}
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

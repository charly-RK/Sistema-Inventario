import { useEffect, useState } from 'react'; 
import { useParams, Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { ShoppingCart, ArrowLeft, Heart, Share, ZoomIn, X } from 'lucide-react';
import { obtenerProductoPorId } from '@/services/productos';
import { obtenerProductosPorCategoria } from '@/services/categorias';

interface ProductoNormalizado {
  id_producto: number;
  nombre: string;
  descripcion: string;
  precio: number;
  salePrice?: number;
  cantidad_disponible: number;
  categorias: any[];
  categoria_nombre: string;
  imagenes: { url: string }[];
  foto_url?: string;
  stock_minimo: number;
  id_categoria?: number;
}

const ProductDetail = () => {
  const { id } = useParams<{ id: string }>();
  const [producto, setProducto] = useState<ProductoNormalizado | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [imagenSeleccionada, setImagenSeleccionada] = useState<string>('');
  const [relatedProducts, setRelatedProducts] = useState<any[]>([]);
  const [zoomOpen, setZoomOpen] = useState(false);

  useEffect(() => {
    const fetchProducto = async () => {
      try {
        setLoading(true);
        setError(null);
        if (!id) throw new Error('No hay ID de producto');

        const productoId = Number(id);
        if (isNaN(productoId)) throw new Error('ID inválido');

        const data = await obtenerProductoPorId(productoId);
        const productoData = data?.producto || data?.data || data;

        if (!productoData || Object.keys(productoData).length === 0) {
          throw new Error('No se encontró el producto');
        }

        // Extraer categoría
        let categoriaNombre = 'Sin categoría';
        let categoriaId = 0;

        if (Array.isArray(productoData.categorias) && productoData.categorias.length > 0) {
          const first = productoData.categorias[0];
          categoriaNombre = first?.nombre ?? first?.categoria ?? String(first);
          categoriaId = first?.id_categoria ?? 0;
        } else if (productoData.categoria_nombre) {
          categoriaNombre = productoData.categoria_nombre;
          categoriaId = productoData.id_categoria ?? 0;
        }

        const productoNormalizado: ProductoNormalizado = {
          id_producto: productoData.id_producto ?? productoData.id ?? productoId,
          nombre: productoData.nombre ?? '',
          descripcion: productoData.descripcion ?? '',
          precio: Number(productoData.precio) || 0,
          salePrice: productoData.salePrice ? Number(productoData.salePrice) : undefined,
          cantidad_disponible: Number(productoData.cantidad_disponible ?? productoData.cantidad) || 0,
          categorias: productoData.categorias ?? [],
          categoria_nombre: categoriaNombre,
          imagenes: productoData.imagenes ?? [],
          foto_url: productoData.foto_url ?? '',
          stock_minimo: productoData.stock_minimo ?? 0,
          id_categoria: categoriaId,
        };

        setProducto(productoNormalizado);

        // Seleccionar primera imagen
        const firstImage =
          productoNormalizado.imagenes.length > 0
            ? productoNormalizado.imagenes[0].url.startsWith('http')
              ? productoNormalizado.imagenes[0].url
              : `http://localhost:5000${productoNormalizado.imagenes[0].url}`
            : productoNormalizado.foto_url || '/placeholder.png';
        setImagenSeleccionada(firstImage);

        // Obtener productos relacionados por categoría
        if (categoriaId > 0) {
          const productosPorCategoria = await obtenerProductosPorCategoria(categoriaId);

          // Normalizar respuesta
          let productosArray: any[] = [];
          if (Array.isArray(productosPorCategoria)) {
            productosArray = productosPorCategoria;
          } else if (productosPorCategoria?.productos && Array.isArray(productosPorCategoria.productos)) {
            productosArray = productosPorCategoria.productos;
          } else if (productosPorCategoria?.data && Array.isArray(productosPorCategoria.data)) {
            productosArray = productosPorCategoria.data;
          }

          // Filtrar el producto actual y normalizar la primera imagen
          const relacionados = productosArray
          .filter((p: any) => p.id_producto !== productoNormalizado.id_producto)
          .map((p: any) => {
            const imagenSeleccionada =
              p.imagenes && p.imagenes.length > 0
                ? p.imagenes[0].url.startsWith("http")
                  ? p.imagenes[0].url
                  : `http://localhost:5000${p.imagenes[0].url}`
                : p.foto_url || "/placeholder.png";

            let categoriaNombre = "Sin categoría";
            if (Array.isArray(p.categorias) && p.categorias.length > 0) {
              const first = p.categorias[0];
              categoriaNombre = first?.nombre ?? first?.categoria ?? String(first);
            } else if (p.categoria_nombre) {
              categoriaNombre = p.categoria_nombre;
            }

    return {
      ...p,
      categoria_nombre: categoriaNombre,
      primeraImagen: imagenSeleccionada,
    };
  });

setRelatedProducts(relacionados);

        } else {
          setRelatedProducts([]);
        }

        setLoading(false);
      } catch (err: any) {
        setError(err.message || 'Error desconocido');
        setLoading(false);
      }
    };

    fetchProducto();
  }, [id]);

  if (loading) return <p className="text-center py-16">Cargando producto...</p>;
  if (error) return (
    <div className="min-h-screen py-8 px-4">
      <div className="container mx-auto">
        <Link to="/products" className="inline-flex items-center text-muted-foreground hover:text-primary mb-6">
          <ArrowLeft className="w-4 h-4 mr-2" /> Volver a Productos
        </Link>
        <div className="text-center py-16 bg-red-50 rounded-lg">
          <h3 className="text-lg font-semibold mb-2 text-red-600">Error</h3>
          <p className="text-red-500 mb-4">{error}</p>
          <Button onClick={() => window.location.reload()}>Reintentar</Button>
        </div>
      </div>
    </div>
  );

  if (!producto) return <p className="text-center py-16">No se encontró el producto</p>;

  const precio = producto.precio;
  const salePrice = producto.salePrice;
  const hasDiscount = salePrice !== undefined && salePrice < precio;
  const discountPercentage = hasDiscount ? Math.round(((precio - salePrice) / precio) * 100) : 0;

  const handleAddToCart = () => alert(`${producto.nombre} agregado al carrito`);
  const openZoom = () => setZoomOpen(true);
  const closeZoom = () => setZoomOpen(false);

  return (
    <div className="min-h-screen py-8 px-4 bg-[hsl(var(--background))] text-[hsl(var(--foreground))]">
      <div className="container mx-auto">
        <div className="mb-6">
          <Link 
            to="/products" 
            className="inline-flex items-center text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--primary))] transition-colors"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Volver a Productos
          </Link>
        </div>

        <div className="grid lg:grid-cols-2 gap-12 mb-16">
          <div className="space-y-4">
            <div className="relative overflow-hidden rounded-lg bg-[hsl(var(--muted))] cursor-zoom-in" onClick={openZoom}>
              {hasDiscount && (
                <Badge variant="destructive" className="absolute top-4 left-4 z-10 text-base px-3 py-1">
                  -{discountPercentage}%
                </Badge>
              )}
              <img src={imagenSeleccionada} alt={producto.nombre} className="w-full h-96 lg:h-[500px] object-cover" />
              <ZoomIn className="absolute bottom-4 right-4 w-6 h-6 text-white" />
            </div>

            {producto.imagenes.length > 1 && (
              <div className="flex gap-2">
                {producto.imagenes.map((img, index) => {
                  const url = img.url.startsWith('http') ? img.url : `http://localhost:5000${img.url}`;
                  return (
                    <img
                      key={index}
                      src={url}
                      alt={`${producto.nombre} ${index}`}
                      className={`w-20 h-20 object-cover rounded cursor-pointer border-2 ${imagenSeleccionada === url ? 'border-primary' : 'border-transparent'}`}
                      onClick={() => setImagenSeleccionada(url)}
                    />
                  );
                })}
              </div>
            )}
          </div>

          <div className="space-y-6">
            <Badge variant="secondary" className="mb-3 bg-[hsl(var(--secondary))] text-[hsl(var(--secondary-foreground))]">
              {producto.categoria_nombre}
            </Badge>
            <h1 className="text-3xl lg:text-4xl font-bold mb-4">{producto.nombre}</h1>
            <p className="text-[hsl(var(--muted-foreground))] text-lg leading-relaxed">{producto.descripcion}</p>

            <div className="space-y-2">
              <div className="flex items-center space-x-3">
                {hasDiscount ? (
                  <>
                    <span className="text-3xl font-bold text-[hsl(var(--success))]">${salePrice!.toFixed(2)}</span>
                    <span className="text-xl text-[hsl(var(--muted-foreground))] line-through">${precio.toFixed(2)}</span>
                  </>
                ) : (
                  <span className="text-3xl font-bold text-[hsl(var(--foreground))]">${precio.toFixed(2)}</span>
                )}
              </div>
              {hasDiscount && (
                <p className="text-[hsl(var(--success))] font-medium">
                  ¡Ahorra ${(precio - salePrice!).toFixed(2)}!
                </p>
              )}
            </div>

            <div className="space-y-4">
              <Button 
                size="lg" 
                className="w-full bg-[hsl(var(--success))] hover:bg-[hsl(var(--success-foreground)/0.1)] text-[hsl(var(--success-foreground))]"
                onClick={handleAddToCart}
              >
                <ShoppingCart className="w-5 h-5 mr-2" /> Agregar al Carrito
              </Button>

              <div className="flex gap-2">
                <Button variant="outline" className="flex-1">
                  <Heart className="w-4 h-4 mr-2" /> Favoritos
                </Button>
                <Button variant="outline" className="flex-1">
                  <Share className="w-4 h-4 mr-2" /> Compartir
                </Button>
              </div>
            </div>

            <Card>
              <CardContent className="p-6">
                <h3 className="font-semibold mb-4">Características del Producto</h3>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-[hsl(var(--muted-foreground))]">Categoría:</span>
                    <span className="font-medium">{producto.categoria_nombre}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[hsl(var(--muted-foreground))]">Disponibilidad:</span>
                    <span className="text-[hsl(var(--success))] font-medium">
                      {producto.cantidad_disponible > 0 ? 'En Stock' : 'Agotado'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[hsl(var(--muted-foreground))]">Envío:</span>
                    <span className="font-medium">Gratis en 24-48h</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[hsl(var(--muted-foreground))]">Garantía:</span>
                    <span className="font-medium">12 meses</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        <div>
          <h2 className="text-2xl font-bold mb-6">Productos Relacionados</h2>
          {relatedProducts.length === 0 ? (
            <p className="text-gray-500">No hay más productos en esta categoría</p>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {relatedProducts.map((related) => (
                <Card key={related.id_producto} className="group">
                  <CardContent className="p-4">
                    <div className="relative overflow-hidden rounded-lg mb-4">
                      <img
                        src={related.primeraImagen}
                        alt={related.nombre}
                        className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                    <h3 className="font-semibold mb-2">{related.nombre}</h3>
                    <p className="text-lg font-bold text-[hsl(var(--foreground))]">${Number(related.precio).toFixed(2)}</p>
                    <Link to={`/product/${related.id_producto}`}>
                      <Button variant="outline" className="w-full mt-4">
                        Ver Detalles
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>

      {zoomOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="relative">
            <X onClick={closeZoom} className="absolute top-2 right-2 w-8 h-8 text-white cursor-pointer" />
            <img src={imagenSeleccionada} alt={producto.nombre} className="max-h-[90vh] max-w-[90vw] object-contain rounded" />
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductDetail;

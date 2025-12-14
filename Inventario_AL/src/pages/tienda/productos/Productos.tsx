import { useState, useEffect } from 'react'; 
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Search, Filter, Star, Eye, ShoppingCart } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';

import { obtenerProductos } from '@/services/productos';
import { obtenerCategorias } from '@/services/categorias';
import { useCarrito } from '@/context/CarritoContext';

// Interfaces
interface Producto {
  id_producto: number;
  nombre: string;
  marca: string;
  modelo: string;
  precio: number;
  salePrice?: number;
  descripcion?: string;
  ubicacion: string;
  cantidad_disponible: number;
  stock_minimo: number;
  foto_url?: string;
  categorias?: any[];
  categoria_nombre: string;
  imagenes?: { url: string }[];
}

interface Categoria {
  id_categoria: number;
  nombre: string;
}

const Products = () => {
  const [listaProductos, setListaProductos] = useState<Producto[]>([]);
  const { agregarAlCarrito } = useCarrito();
  const { toast } = useToast(); // ✅ Importante: hook del toast

  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('Todos');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const productosResp = await obtenerProductos();
        const productosArray = Array.isArray(productosResp)
          ? productosResp
          : productosResp?.productos && Array.isArray(productosResp.productos)
          ? productosResp.productos
          : [];

        const productosNormalizados = productosArray.map((p: any) => {
          let categoriaNombre = 'Sin categoría';
          if (Array.isArray(p.categorias) && p.categorias.length > 0) {
            const first = p.categorias[0];
            categoriaNombre = first?.nombre ?? first?.categoria ?? String(first);
          } else if (p.categoria_nombre) {
            categoriaNombre = p.categoria_nombre;
          } else if (p.categoria) {
            categoriaNombre = p.categoria;
          }

          return {
            id_producto: p.id_producto ?? p.id ?? p.idProducto ?? null,
            nombre: p.nombre ?? '',
            marca: p.marca ?? '',
            modelo: p.modelo ?? '',
            precio: typeof p.precio === 'number' ? p.precio : Number(p.precio) || 0,
            salePrice: typeof p.salePrice === 'number' ? p.salePrice : undefined,
            descripcion: p.descripcion ?? '',
            ubicacion: p.ubicacion?.toLowerCase() ?? 'bodega',
            cantidad_disponible:
              typeof p.cantidad_disponible === 'number'
                ? p.cantidad_disponible
                : typeof p.cantidad === 'number'
                ? p.cantidad
                : Number(p.cantidad) || 0,
            categorias: p.categorias ?? [],
            categoria_nombre: categoriaNombre,
            imagenes: p.imagenes ?? [],
            foto_url: p.foto_url ?? '',
            stock_minimo: p.stock_minimo ?? 0,
          };
        });

        setListaProductos(productosNormalizados);

        const categoriasResp = await obtenerCategorias();
        const categoriasArray = Array.isArray(categoriasResp)
          ? categoriasResp
          : categoriasResp?.categorias && Array.isArray(categoriasResp.categorias)
          ? categoriasResp.categorias
          : [];

        const categoriasNormalizadas: Categoria[] = categoriasArray.map((c: any) => ({
          id_categoria: c.id_categoria ?? c.id ?? 0,
          nombre: c.nombre ?? c.categoria ?? 'Sin nombre',
        }));
        setCategorias(categoriasNormalizadas);
      } catch (error) {
        console.error('Error cargando productos o categorías:', error);
        setListaProductos([]);
        setCategorias([]);
      }
    };

    fetchData();
  }, []);

  const filteredProducts = listaProductos.filter((producto) => {
    const q = searchTerm.trim().toLowerCase();
    const matchesSearch =
      !q ||
      producto.nombre.toLowerCase().includes(q) ||
      producto.marca.toLowerCase().includes(q) ||
      producto.modelo.toLowerCase().includes(q);

    const matchesCategory = selectedCategory === 'Todos' || producto.categoria_nombre === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="container mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-4">Todos los Productos</h1>
          <p className="text-muted-foreground">Explora nuestra completa colección de productos</p>
        </div>

        {/* Filters */}
        <div className="mb-8 space-y-4">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              id="search-products"
              placeholder="Buscar productos..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9"
            />
          </div>

          <div>
            <div className="flex items-center gap-2 mb-3">
              <Filter className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm font-medium">Categorías:</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {['Todos', ...categorias.map((c) => c.nombre)].map((category) => (
                <Button
                  key={category}
                  variant={selectedCategory === category ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSelectedCategory(category)}
                  className={selectedCategory === category ? 'bg-primary text-primary-foreground' : ''}
                >
                  {category}
                </Button>
              ))}
            </div>
          </div>
        </div>

        <div className="mb-6">
          <p className="text-muted-foreground">
            Mostrando {filteredProducts.length} producto{filteredProducts.length !== 1 ? 's' : ''}
            {selectedCategory !== 'Todos' && ` en ${selectedCategory}`}
            {searchTerm && ` para "${searchTerm}"`}
          </p>
        </div>

        {/* Products Grid */}
        {filteredProducts.length > 0 ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredProducts.map((producto) => {
              const hasDiscount = producto.salePrice && producto.salePrice < producto.precio;
              const discountPercentage = hasDiscount
                ? Math.round(((producto.precio - producto.salePrice!) / producto.precio) * 100)
                : 0;

              const imagenSeleccionada =
                producto.imagenes && producto.imagenes.length > 0
                  ? producto.imagenes[0].url.startsWith('http')
                    ? producto.imagenes[0].url
                    : `http://localhost:5000${producto.imagenes[0].url}`
                  : producto.foto_url || '/placeholder.png';

              return (
                <div
                  key={producto.id_producto}
                  className="border rounded-2xl p-4 flex flex-col shadow-sm hover:shadow-md transition"
                >
                  <div className="w-full h-48 bg-gray-200 mb-4 relative overflow-hidden rounded-lg">
                    {hasDiscount && (
                      <Badge variant="destructive" className="absolute top-2 left-2 bg-red-500">
                        -{discountPercentage}%
                      </Badge>
                    )}
                    <img
                      src={imagenSeleccionada}
                      alt={producto.nombre}
                      className="w-full h-48 object-cover transition-transform duration-300"
                    />
                  </div>

                  <Badge variant="secondary" className="text-xs mb-2">
                    {producto.categoria_nombre}
                  </Badge>

                  <h3 className="font-semibold text-lg mb-2">{producto.nombre}</h3>
                  <p className="text-sm text-muted-foreground mb-4 line-clamp-2">{producto.descripcion}</p>

                  <div className="flex items-center gap-2 mb-4">
                    {hasDiscount ? (
                      <>
                        <span className="text-lg font-bold">${producto.salePrice!.toFixed(2)}</span>
                        <span className="text-sm text-muted-foreground line-through">
                          ${producto.precio.toFixed(2)}
                        </span>
                      </>
                    ) : (
                      <span className="text-lg font-bold">${producto.precio.toFixed(2)}</span>
                    )}
                  </div>

                  <div className="flex gap-2 mt-auto">
                    <Button 
                      className="flex-1 bg-green-600 hover:bg-green-700 text-white"
                      onClick={() => {
                        agregarAlCarrito({
                          id_producto: producto.id_producto,
                          nombre: producto.nombre,
                          precio: producto.precio,
                          salePrice: producto.salePrice,
                          cantidad: 1,
                          foto_url: producto.foto_url,
                          imagenes: producto.imagenes,
                        });
                        
                        // ✅ Toast en lugar de alert
                        toast({
                          title: "Producto agregado",
                          description: `${producto.nombre} fue añadido al carrito.`,
                        });
                      }}
                    >
                      <ShoppingCart className="w-4 h-4 mr-2" />
                      Agregar al Carrito
                    </Button>
                    <Link to={`/product/${producto.id_producto}`}>
                      <Button variant="outline" size="icon">
                        <Eye className="w-4 h-4" />
                      </Button>
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-16">
            <h3 className="text-lg font-semibold mb-2">No se encontraron productos</h3>
            <p className="text-muted-foreground mb-4">Intenta cambiar los filtros o buscar algo diferente</p>
            <Button
              variant="outline"
              onClick={() => {
                setSelectedCategory('Todos');
                setSearchTerm('');
              }}
            >
              Limpiar Filtros
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Products;

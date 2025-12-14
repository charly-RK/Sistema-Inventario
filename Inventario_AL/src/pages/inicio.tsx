import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Link } from 'react-router-dom';
import { ShoppingBag, Truck, Shield, Headphones, ShoppingCart, Eye, Star } from 'lucide-react';

// Interface para el producto
interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  salePrice?: number;
  image: string;
  category: string;
  rating?: number;
}

// Datos de productos
const products: Product[] = [
  {
    id: '1',
    name: 'iPhone 15 Pro',
    category: 'Electrónicos',
    description: 'El iPhone más avanzado con chip A17 Pro y cámara de 48MP. Pantalla Super Retina XDR de 6.1 pulgadas.',
    price: 1199.00,
    salePrice: 999.00,
    image: '/images/iphone15pro.jpg',
    rating: 4.8
  },
  {
    id: '2',
    name: 'Samsung Galaxy Watch',
    category: 'Accesorios',
    description: 'Smartwatch avanzado con monitoreo de salud y GPS integrado. Resistente al agua.',
    price: 299.00,
    salePrice: 199.00,
    image: '/images/galaxy-watch.jpg',
    rating: 4.5
  },
  {
    id: '3',
    name: 'Adidas Ultraboost',
    category: 'Deportes',
    description: 'Zapatillas de running con tecnología Boost para máximo retorno de energía.',
    price: 180.00,
    salePrice: 140.00,
    image: '/images/ultraboost.jpg',
    rating: 4.6
  },
  {
    id: '4',
    name: 'MacBook Air M2',
    category: 'Electrónicos',
    description: 'Increíblemente delgada y ligera con el chip M2. Ideal para productividad y creatividad.',
    price: 1299.00,
    image: '/images/macbook-air.jpg',
    rating: 4.9
  },
  {
    id: '5',
    name: 'Sony WH-1000XM4',
    category: 'Audio',
    description: 'Auriculares inalámbricos con cancelación de ruido líder en la industria.',
    price: 349.00,
    image: '/images/sony-headphones.jpg',
    rating: 4.7
  }
];

// Hook simple para el carrito (local state)
import { useState } from 'react';

const useCart = () => {
  const [cartItems, setCartItems] = useState<Product[]>([]);

  const addToCart = (product: Product) => {
    setCartItems(prev => [...prev, product]);
    return { success: true };
  };

  return {
    cartItems,
    addToCart
  };
};

// Hook simple para toast notifications
const useToast = () => {
  const toast = (options: { title: string; description: string }) => {
    // En una implementación real, aquí integrarías tu sistema de notificaciones
    console.log('Toast:', options.title, '-', options.description);
    // Para demo, mostramos un alert simple
    alert(`${options.title}: ${options.description}`);
  };

  return { toast };
};

// Componente ProductCard
const ProductCard = ({ product }: { product: Product }) => {
  const { addToCart } = useCart();
  const { toast } = useToast();

  const handleAddToCart = () => {
    const result = addToCart(product);
    if (result.success) {
      toast({
        title: "Producto agregado",
        description: `${product.name} se agregó al carrito.`,
      });
    }
  };

  const hasDiscount = product.salePrice && product.salePrice < product.price;
  const discountPercentage = hasDiscount 
    ? Math.round(((product.price - product.salePrice!) / product.price) * 100)
    : 0;

  return (
    <Card className="group bg-white hover:bg-gray-50 transition-all duration-300 hover:shadow-xl border border-gray-200">
      <CardContent className="p-4">
        <div className="relative overflow-hidden rounded-lg mb-4">
          {hasDiscount && (
            <Badge variant="destructive" className="absolute top-2 left-2 z-10 bg-red-500">
              -{discountPercentage}%
            </Badge>
          )}
          <div className="w-full h-48 bg-gray-200 flex items-center justify-center">
            <img 
              src={product.image} 
              alt={product.name}
              className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
            />
          </div>
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300" />
        </div>
        
        <div className="space-y-2">
          <Badge variant="secondary" className="text-xs bg-blue-100 text-blue-800">
            {product.category}
          </Badge>
          
          <h3 className="font-semibold text-lg text-gray-900 group-hover:text-blue-600 transition-colors">
            {product.name}
          </h3>
          
          {product.rating && (
            <div className="flex items-center space-x-1">
              <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
              <span className="text-sm text-gray-600">{product.rating}</span>
            </div>
          )}
          
          <p className="text-sm text-gray-600 line-clamp-2">
            {product.description}
          </p>
          
          <div className="flex items-center space-x-2">
            {hasDiscount ? (
              <>
                <span className="text-lg font-bold text-gray-900">
                  ${product.salePrice!.toFixed(2)}
                </span>
                <span className="text-sm text-gray-500 line-through">
                  ${product.price.toFixed(2)}
                </span>
              </>
            ) : (
              <span className="text-lg font-bold text-gray-900">
                ${product.price.toFixed(2)}
              </span>
            )}
          </div>
        </div>
      </CardContent>
      
      <CardFooter className="p-4 pt-0 flex gap-2">
        <Button 
          onClick={handleAddToCart}
          className="flex-1 bg-green-600 hover:bg-green-700 text-white"
        >
          <ShoppingCart className="w-4 h-4 mr-2" />
          Agregar al Carrito
        </Button>
        
        <Link to={`/product/${product.id}`}>
          <Button variant="outline" size="icon" className="border-gray-300">
            <Eye className="w-4 h-4" />
          </Button>
        </Link>
      </CardFooter>
    </Card>
  );
};

// Componente principal Inicio
const Inicio = () => {
  const featuredProducts = products.filter(product => product.salePrice).slice(0, 3);
  const popularProducts = products.slice(0, 4);

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-blue-600 to-purple-700 py-20 px-4">
        <div className="container mx-auto text-center">
          <Badge variant="secondary" className="mb-4 bg-white/20 text-white border-none">
            Ofertas Especiales
          </Badge>
          <h1 className="text-4xl md:text-6xl font-bold mb-6 text-white">
            Encuentra Todo lo que
            <span className="text-yellow-300 block">Necesitas Aquí</span>
          </h1>
          <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto">
            Descubre nuestra amplia selección de productos de tecnología, deportes y hogar con los mejores precios del mercado.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/products">
              <Button size="lg" className="bg-white text-blue-600 hover:bg-gray-100">
                <ShoppingBag className="w-5 h-5 mr-2" />
                Ver Productos
              </Button>
            </Link>
            <Button variant="outline" size="lg" className="border-white text-white hover:bg-white/10">
              Conocer Más
            </Button>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 px-4 bg-gray-50">
        <div className="container mx-auto">
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Truck className="w-6 h-6 text-blue-600" />
              </div>
              <h3 className="font-semibold mb-2 text-gray-900">Envío Gratis</h3>
              <p className="text-gray-600">En compras mayores a $50</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Shield className="w-6 h-6 text-green-600" />
              </div>
              <h3 className="font-semibold mb-2 text-gray-900">Compra Segura</h3>
              <p className="text-gray-600">Pagos protegidos 100%</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Headphones className="w-6 h-6 text-purple-600" />
              </div>
              <h3 className="font-semibold mb-2 text-gray-900">Soporte 24/7</h3>
              <p className="text-gray-600">Atención al cliente siempre</p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      {featuredProducts.length > 0 && (
        <section className="py-16 px-4">
          <div className="container mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold mb-4 text-gray-900">Ofertas Especiales</h2>
              <p className="text-gray-600">No te pierdas estos descuentos increíbles</p>
            </div>
            
            <div className="grid md:grid-cols-3 gap-6 mb-8">
              {featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
            
            <div className="text-center">
              <Link to="/products">
                <Button variant="outline" className="border-gray-300">
                  Ver Todas las Ofertas
                </Button>
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Popular Products */}
      <section className="py-16 px-4 bg-gray-50">
        <div className="container mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4 text-gray-900">Productos Populares</h2>
            <p className="text-gray-600">Los más vendidos de la semana</p>
          </div>
          
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {popularProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
          
          <div className="text-center mt-8">
            <Link to="/products">
              <Button className="bg-blue-600 hover:bg-blue-700">
                Ver Todos los Productos
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Inicio;
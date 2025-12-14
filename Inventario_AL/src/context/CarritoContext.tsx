import { createContext, useContext, useState, useEffect } from 'react';

// Interfaz del producto en el carrito
interface ItemCarrito {
  id_producto: number;
  nombre: string;
  precio: number;
  salePrice?: number;
  cantidad: number;
  foto_url?: string;
  imagenes?: { url: string }[];
}

// Interfaz del contexto
interface CarritoContextType {
  items: ItemCarrito[];
  agregarAlCarrito: (producto: ItemCarrito) => void;
  eliminarDelCarrito: (id_producto: number) => void;
  actualizarCantidad: (id_producto: number, cantidad: number) => void;
  limpiarCarrito: () => void;
  totalItems: number;
  totalPrecio: number;
}

// Crear el contexto
const CarritoContext = createContext<CarritoContextType | undefined>(undefined);

// Proveedor del contexto
export const CarritoProvider = ({ children }: { children: React.ReactNode }) => {
  const [items, setItems] = useState<ItemCarrito[]>([]);

  // Cargar carrito del localStorage al montar
  useEffect(() => {
    const carritoGuardado = localStorage.getItem('carrito');
    if (carritoGuardado) {
      try {
        setItems(JSON.parse(carritoGuardado));
      } catch (error) {
        console.error('Error al cargar carrito:', error);
      }
    }
  }, []);

  // Guardar carrito en localStorage cuando cambie
  useEffect(() => {
    localStorage.setItem('carrito', JSON.stringify(items));
  }, [items]);

  const agregarAlCarrito = (producto: ItemCarrito) => {
    setItems((prevItems) => {
      const itemExistente = prevItems.find((item) => item.id_producto === producto.id_producto);

      if (itemExistente) {
        // Si el producto ya existe, aumenta la cantidad
        return prevItems.map((item) =>
          item.id_producto === producto.id_producto
            ? { ...item, cantidad: item.cantidad + producto.cantidad }
            : item
        );
      } else {
        // Si no existe, lo añade
        return [...prevItems, producto];
      }
    });
  };

  const eliminarDelCarrito = (id_producto: number) => {
    setItems((prevItems) => prevItems.filter((item) => item.id_producto !== id_producto));
  };

  const actualizarCantidad = (id_producto: number, cantidad: number) => {
    if (cantidad <= 0) {
      eliminarDelCarrito(id_producto);
      return;
    }

    setItems((prevItems) =>
      prevItems.map((item) =>
        item.id_producto === id_producto ? { ...item, cantidad } : item
      )
    );
  };

  const limpiarCarrito = () => {
    setItems([]);
  };

  const totalItems = items.reduce((sum, item) => sum + item.cantidad, 0);
  const totalPrecio = items.reduce((sum, item) => {
    const precio = item.salePrice || item.precio;
    return sum + precio * item.cantidad;
  }, 0);

  return (
    <CarritoContext.Provider
      value={{
        items,
        agregarAlCarrito,
        eliminarDelCarrito,
        actualizarCantidad,
        limpiarCarrito,
        totalItems,
        totalPrecio,
      }}
    >
      {children}
    </CarritoContext.Provider>
  );
};

// Hook para usar el carrito
export const useCarrito = () => {
  const context = useContext(CarritoContext);
  if (!context) {
    throw new Error('useCarrito debe usarse dentro de CarritoProvider');
  }
  return context;
};
const API_URL = "http://localhost:5000/api/productos";

// Interfaces TypeScript
export interface ProductoBodega {
  id_bodega: number;
  stock: number;
  nombre_bodega?: string;
  tipo_bodega?: string;
}

export interface Producto {
  [x: string]: any;
  id_producto: number;
  nombre: string;
  marca: string;
  modelo: string;
  precio: number;
  descripcion?: string;
  cantidad_disponible: number;
  stock_minimo: number;
  foto_url?: string;
  fecha_creacion: string;
  fecha_actualizacion: string;
  categorias: Categoria[];
  proveedores: ProveedorProducto[];
  imagenes: ImagenProducto[];
  bodegas?: ProductoBodega[];
}

export interface Categoria {
  id_categoria: number;
  nombre: string;
}

export interface Proveedor {
  id_proveedor: number;
  nombre: string;
  ruc: string;
}

export interface ProveedorProducto {
  id_proveedor: number;
  nombre: string;
  codigo_proveedor?: string;
  precio_compra?: number;
}

export interface ImagenProducto {
  id_imagen: number;
  url: string;
  orden: number;
}

export interface Bodega {
  id_bodega: number;
  nombre: string;
  tipo: string;
}

export interface CrearProductoData {
  nombre: string;
  marca: string;
  modelo: string;
  precio: number;
  descripcion?: string;
  cantidad_disponible?: number;
  stock_minimo?: number;
  id_categoria?: number;
  id_proveedor?: number;
  codigo_proveedor?: string;
  precio_compra?: number;
  imagenes?: File[];
}

export interface ActualizarProductoData {
  nombre?: string;
  marca?: string;
  modelo?: string;
  precio?: number;
  descripcion?: string;
  stock_minimo?: number;
  cantidad_disponible?: number;
  id_categoria?: number;
  id_proveedor?: number;
  codigo_proveedor?: string;
  precio_compra?: number;
  eliminarImagenesIds?: number[];
  nuevasImagenes?: File[];
}

export interface AjusteStockData {
  delta: number;
  id_usuario: number;
  id_bodega?: number;
  observaciones?: string;
}

/**
 * Crear nuevo producto (usando FormData)
 */
export const crearProducto = async (productoData: CrearProductoData): Promise<any> => {
  try {
    const formData = new FormData();
    
    // Agregar campos básicos
    formData.append('nombre', productoData.nombre);
    formData.append('marca', productoData.marca);
    formData.append('modelo', productoData.modelo);
    formData.append('precio', productoData.precio.toString());
    
    if (productoData.descripcion) formData.append('descripcion', productoData.descripcion);
    if (productoData.cantidad_disponible) formData.append('cantidad_disponible', productoData.cantidad_disponible.toString());
    if (productoData.stock_minimo) formData.append('stock_minimo', productoData.stock_minimo.toString());
    if (productoData.id_categoria) formData.append('id_categoria', productoData.id_categoria.toString());
    if (productoData.id_proveedor) formData.append('id_proveedor', productoData.id_proveedor.toString());
    if (productoData.codigo_proveedor) formData.append('codigo_proveedor', productoData.codigo_proveedor);
    if (productoData.precio_compra) formData.append('precio_compra', productoData.precio_compra.toString());
    
    // Agregar imágenes
    if (productoData.imagenes) {
      productoData.imagenes.forEach((imagen, index) => {
        formData.append('imagenes', imagen);
      });
    }

    const res = await fetch(API_URL, {
      method: "POST",
      body: formData,
      headers: {
        "x-auth-token": localStorage.getItem("token") || ""
      }
    });

    if (!res.ok) {
      const errorData = await res.json();
      throw new Error(errorData.message || "Error al crear producto");
    }
    
    return await res.json();
  } catch (error) {
    console.error("Error creando producto:", error);
    return { 
      success: false, 
      message: error instanceof Error ? error.message : "Error de conexión con el servidor" 
    };
  }
};

/**
 * Obtener todos los productos
 */
export const obtenerProductos = async (): Promise<{success: boolean; productos?: Producto[]; message?: string}> => {
  try {
    const res = await fetch(API_URL);
    if (!res.ok) throw new Error("Error al obtener productos");
    return await res.json();
  } catch (error) {
    console.error("Error al obtener productos:", error);
    return { 
      success: false, 
      message: "Error al conectar con el servidor" 
    };
  }
};

/**
 * Obtener producto por ID
 */
export const obtenerProductoPorId = async (id: number): Promise<{success: boolean; producto?: Producto; message?: string}> => {
  try {
    const res = await fetch(`${API_URL}/${id}`);
    if (!res.ok) throw new Error("Error al obtener producto");
    return await res.json();
  } catch (error) {
    console.error("Error al obtener producto:", error);
    return { 
      success: false, 
      message: "Error al conectar con el servidor" 
    };
  }
};

/**
 * Actualizar producto
 */
export const actualizarProducto = async (id: number, productoData: ActualizarProductoData): Promise<any> => {
  try {
    const formData = new FormData();
    
    // Agregar campos actualizados
    if (productoData.nombre) formData.append('nombre', productoData.nombre);
    if (productoData.marca) formData.append('marca', productoData.marca);
    if (productoData.modelo) formData.append('modelo', productoData.modelo);
    if (productoData.precio) formData.append('precio', productoData.precio.toString());
    if (productoData.descripcion !== undefined) formData.append('descripcion', productoData.descripcion);
    if (productoData.stock_minimo !== undefined) formData.append('stock_minimo', productoData.stock_minimo.toString());
    if (productoData.cantidad_disponible !== undefined) formData.append('cantidad_disponible', productoData.cantidad_disponible.toString());
    if (productoData.id_categoria !== undefined) formData.append('id_categoria', productoData.id_categoria.toString());
    if (productoData.id_proveedor !== undefined) formData.append('id_proveedor', productoData.id_proveedor.toString());
    if (productoData.codigo_proveedor !== undefined) formData.append('codigo_proveedor', productoData.codigo_proveedor);
    if (productoData.precio_compra !== undefined) formData.append('precio_compra', productoData.precio_compra.toString());
    
    // Agregar IDs de imágenes a eliminar
    if (productoData.eliminarImagenesIds) {
      productoData.eliminarImagenesIds.forEach(id => {
        formData.append('eliminarImagenesIds', id.toString());
      });
    }
    
    // Agregar nuevas imágenes
    if (productoData.nuevasImagenes) {
      productoData.nuevasImagenes.forEach((imagen, index) => {
        formData.append('imagenes', imagen);
      });
    }

    const res = await fetch(`${API_URL}/${id}`, {
      method: "PUT",
      body: formData,
      headers: {
        "x-auth-token": localStorage.getItem("token") || ""
      }
    });

    if (!res.ok) {
      const errorData = await res.json();
      throw new Error(errorData.message || "Error al actualizar producto");
    }
    
    return await res.json();
  } catch (error) {
    console.error("Error al actualizar producto:", error);
    return { 
      success: false, 
      message: error instanceof Error ? error.message : "Error al conectar con el servidor" 
    };
  }
};

/**
 * Ajustar stock
 */
export const ajustarStock = async (id: number, data: AjusteStockData): Promise<{success: boolean; producto?: Producto; message?: string}> => {
  try {
    const res = await fetch(`${API_URL}/${id}/stock`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        "x-auth-token": localStorage.getItem("token") || ""
      },
      body: JSON.stringify(data)
    });
    
    if (!res.ok) {
      const errorData = await res.json();
      throw new Error(errorData.message || "Error al ajustar stock");
    }
    
    return await res.json();
  } catch (error) {
    console.error("Error al ajustar stock:", error);
    return { 
      success: false, 
      message: error instanceof Error ? error.message : "Error al conectar con el servidor" 
    };
  }
};

/**
 * Obtener productos con stock bajo
 */
export const obtenerProductosStockBajo = async (umbral?: number): Promise<{success: boolean; productos?: Producto[]; message?: string}> => {
  try {
    const url = umbral ? `${API_URL}/stock-bajo?umbral=${umbral}` : `${API_URL}/stock-bajo`;
    const res = await fetch(url);
    
    if (!res.ok) throw new Error("Error al obtener productos con stock bajo");
    return await res.json();
  } catch (error) {
    console.error("Error al obtener productos con stock bajo:", error);
    return { 
      success: false, 
      message: "Error al conectar con el servidor" 
    };
  }
};

/**
 * Eliminar producto
 */
export const eliminarProducto = async (id: number): Promise<{success: boolean; message?: string}> => {
  try {
    const res = await fetch(`${API_URL}/${id}`, {
      method: "DELETE",
      headers: {
        "x-auth-token": localStorage.getItem("token") || ""
      }
    });
    
    if (!res.ok) {
      const errorData = await res.json();
      throw new Error(errorData.message || "Error al eliminar producto");
    }
    
    return await res.json();
  } catch (error) {
    console.error("Error al eliminar producto:", error);
    return { 
      success: false, 
      message: error instanceof Error ? error.message : "Error al conectar con el servidor" 
    };
  }
};

/**
 * Obtener categorías disponibles
 */
export const obtenerCategorias = async (): Promise<{success: boolean; categorias?: Categoria[]; message?: string}> => {
  try {
    const res = await fetch(`${API_URL}/categorias`);
    if (!res.ok) throw new Error("Error al obtener categorías");
    return await res.json();
  } catch (error) {
    console.error("Error al obtener categorías:", error);
    return { 
      success: false, 
      message: "Error al conectar con el servidor" 
    };
  }
};

/**
 * Obtener proveedores disponibles
 */
export const obtenerProveedores = async (): Promise<{success: boolean; proveedores?: Proveedor[]; message?: string}> => {
  try {
    const res = await fetch(`${API_URL}/proveedores`);
    if (!res.ok) throw new Error("Error al obtener proveedores");
    return await res.json();
  } catch (error) {
    console.error("Error al obtener proveedores:", error);
    return { 
      success: false, 
      message: "Error al conectar con el servidor" 
    };
  }
};

/**
 * Obtener bodegas disponibles
 */
export const obtenerBodegas = async (): Promise<{success: boolean; bodegas?: Bodega[]; message?: string}> => {
  try {
    const res = await fetch(`${API_URL}/bodegas`);
    if (!res.ok) throw new Error("Error al obtener bodegas");
    return await res.json();
  } catch (error) {
    console.error("Error al obtener bodegas:", error);
    return { 
      success: false, 
      message: "Error al conectar con el servidor" 
    };
  }
};

// Funciones auxiliares
export const tieneStockBajo = (producto: Producto): boolean => {
  return producto.cantidad_disponible <= producto.stock_minimo;
};

export const obtenerCategoriaPrincipal = (producto: Producto): string => {
  return producto.categorias.length > 0 ? producto.categorias[0].nombre : 'Sin categoría';
};

export const obtenerProveedorPrincipal = (producto: Producto): string => {
  return producto.proveedores.length > 0 ? producto.proveedores[0].nombre : 'Sin proveedor';
};

export const formatearPrecio = (precio: number): string => {
  return new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: 'USD'
  }).format(precio);
};

export const obtenerImagenPrincipal = (producto: Producto): string => {
  if (producto.imagenes.length > 0) {
    // Ordenar por orden y obtener la primera
    const imagenOrdenada = [...producto.imagenes].sort((a, b) => a.orden - b.orden)[0];
    return imagenOrdenada.url;
  }
  return producto.foto_url || '/placeholder-product.jpg';
};
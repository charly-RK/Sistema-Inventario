
export interface Proveedor {
  id_proveedor: number;
  nombre: string;
  ruc: string;
  telefono?: string;
  correo?: string;
  direccion?: string;
  tipo_proveedor?: 'nacional' | 'importador' | 'internacional';
  estado?: boolean;
  fecha_registro?: string;
}

// Interfaces para Productos
export interface Producto {
  id_producto: number;
  nombre: string;
  marca: string;
  modelo: string;
  precio: number;
  precio_actual?: number; 
  descripcion?: string;
  cantidad_disponible: number;
  stock_actual?: number; 
  stock_minimo: number;
  foto_url?: string;
  fecha_creacion: string;
  fecha_actualizacion: string;
  categorias?: Categoria[];
  proveedores?: ProveedorProducto[];
  imagenes?: ImagenProducto[];
}

export interface Categoria {
  id_categoria: number;
  nombre: string;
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

// Interfaces para Usuarios
export interface Usuario {
  id_usuario: number;
  nombre: string;
  correo: string;
  id_rol?: number;
  estado?: boolean;
}

// Interfaces para Compras
export interface DetalleCompra {
  id_producto: number;
  cantidad: number;
  precio_unitario: number;
}

export interface CompraData {
  id_proveedor: number;
  id_usuario: number;
  detalles: DetalleCompra[];
  numero_factura?: string;
  fecha_emision?: string;
  fecha_vencimiento?: string;
}


export interface ProveedorForm {
  id_proveedor: number;
  nombre: string;
  ruc: string;
  telefono: string;
  correo: string;
  estado: boolean; 
  direccion?: string;
  tipo_proveedor?: string;
}

export interface ProductoForm {
  id_producto: number;
  nombre: string;
  marca: string;
  modelo: string;
  precio: number;
  precio_actual: number; 
  cantidad_disponible: number;
  stock_actual: number; 
  descripcion?: string;
  foto_url?: string;
  stock_minimo?: number;
}
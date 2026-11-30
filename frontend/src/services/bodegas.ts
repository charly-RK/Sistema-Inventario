import { API_BASE_URL } from "./config";
const API_URL = `${API_BASE_URL}/bodegas`;

// =======================================
// Interfaces
// =======================================

export interface Bodega {
  id_bodega: number;
  nombre: string;
  tipo: 'bodega' | 'exhibicion' | 'transito';
  descripcion?: string;
  capacidad_maxima?: number;
  estado: boolean;
  fecha_creacion: string;
}

export interface CrearBodegaData {
  nombre: string;
  tipo: 'bodega' | 'exhibicion' | 'transito';
  descripcion?: string;
  capacidad_maxima?: number;
}

export interface ActualizarBodegaData {
  nombre?: string;
  tipo?: 'bodega' | 'exhibicion' | 'transito';
  descripcion?: string;
  capacidad_maxima?: number;
  estado?: boolean;
}

export interface ProductoInventario {
  id_producto: number;
  nombre: string;
  marca: string;
  modelo: string;
  precio: number;
  stock: number;
  stock_minimo: number;
  cantidad_disponible: number;
  categoria?: string;
  stock_bajo: boolean;
  sin_stock: boolean;
}

export interface EstadisticasBodega {
  bodega: Bodega;
  estadisticas: {
    total_productos: number;
    total_stock: number;
    productos_sin_stock: number;
    productos_stock_bajo: number;
    capacidad_utilizada: number;
  };
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  total?: number;
  error?: string;
}

// =======================================
// Servicios
// =======================================

export const obtenerBodegas = async (): Promise<ApiResponse<Bodega[]>> => {
  try {
    const response = await fetch(API_URL, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      }
    });

    if (!response.ok) {
      throw new Error(`Error ${response.status}: ${response.statusText}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error obteniendo bodegas:', error);
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Error al obtener las bodegas'
    };
  }
};

export const obtenerBodegaPorId = async (id_bodega: number): Promise<ApiResponse<Bodega>> => {
  try {
    const response = await fetch(`${API_URL}/${id_bodega}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      }
    });

    if (!response.ok) {
      throw new Error(`Error ${response.status}: ${response.statusText}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error obteniendo bodega:', error);
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Error al obtener la bodega'
    };
  }
};

export const crearBodega = async (bodegaData: CrearBodegaData): Promise<ApiResponse<Bodega>> => {
  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      },
      body: JSON.stringify(bodegaData)
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || `Error ${response.status}: ${response.statusText}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error creando bodega:', error);
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Error al crear la bodega'
    };
  }
};

export const actualizarBodega = async (id_bodega: number, bodegaData: ActualizarBodegaData): Promise<ApiResponse<Bodega>> => {
  try {
    const response = await fetch(`${API_URL}/${id_bodega}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      },
      body: JSON.stringify(bodegaData)
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || `Error ${response.status}: ${response.statusText}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error actualizando bodega:', error);
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Error al actualizar la bodega'
    };
  }
};

export const eliminarBodega = async (id_bodega: number): Promise<ApiResponse<{ id_bodega: number }>> => {
  try {
    const response = await fetch(`${API_URL}/${id_bodega}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      }
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || `Error ${response.status}: ${response.statusText}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error eliminando bodega:', error);
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Error al eliminar la bodega'
    };
  }
};

export const obtenerEstadisticasBodega = async (id_bodega: number): Promise<ApiResponse<EstadisticasBodega>> => {
  try {
    const response = await fetch(`${API_URL}/${id_bodega}/estadisticas`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      }
    });

    if (!response.ok) {
      throw new Error(`Error ${response.status}: ${response.statusText}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error obteniendo estadísticas de bodega:', error);
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Error al obtener las estadísticas de la bodega'
    };
  }
};

export const obtenerInventarioBodega = async (id_bodega: number): Promise<ApiResponse<ProductoInventario[]>> => {
  try {
    const response = await fetch(`${API_URL}/${id_bodega}/inventario`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      }
    });

    if (!response.ok) {
      throw new Error(`Error ${response.status}: ${response.statusText}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error obteniendo inventario de bodega:', error);
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Error al obtener el inventario de la bodega'
    };
  }
};

// Función auxiliar para obtener bodegas por tipo
export const obtenerBodegasPorTipo = async (tipo: 'bodega' | 'exhibicion' | 'transito'): Promise<Bodega[]> => {
  try {
    const response = await obtenerBodegas();
    if (response.success && response.data) {
      return response.data.filter(bodega => bodega.tipo === tipo);
    }
    return [];
  } catch (error) {
    console.error('Error obteniendo bodegas por tipo:', error);
    return [];
  }
};

// Función auxiliar para obtener bodega principal de almacenamiento
export const obtenerBodegaPrincipalAlmacenamiento = async (): Promise<Bodega | null> => {
  try {
    const bodegasAlmacenamiento = await obtenerBodegasPorTipo('bodega');
    return bodegasAlmacenamiento.length > 0 ? bodegasAlmacenamiento[0] : null;
  } catch (error) {
    console.error('Error obteniendo bodega principal:', error);
    return null;
  }
};

// Función auxiliar para obtener bodega principal de exhibición
export const obtenerBodegaPrincipalExhibicion = async (): Promise<Bodega | null> => {
  try {
    const bodegasExhibicion = await obtenerBodegasPorTipo('exhibicion');
    return bodegasExhibicion.length > 0 ? bodegasExhibicion[0] : null;
  } catch (error) {
    console.error('Error obteniendo bodega de exhibición:', error);
    return null;
  }
};
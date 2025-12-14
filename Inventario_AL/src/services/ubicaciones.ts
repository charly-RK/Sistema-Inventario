const API_URL = "http://localhost:5000/api/ubicaciones";

export interface ResumenUbicacion {
  id_producto: number;
  producto: string;
  marca: string;
  modelo: string;
  en_exhibicion: number;
  en_bodega: number;
  total: number;
}

export interface MovimientoResponse {
  success: boolean;
  message: string;
  producto?: {
    id_producto: number;
    nombre: string;
  };
  cantidad_movida?: number;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  total?: number;
  error?: string;
}

export const obtenerResumenUbicaciones = async (): Promise<ApiResponse<ResumenUbicacion[]>> => {
  try {
    const response = await fetch(`${API_URL}/resumen`, {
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
    
    // Debug: ver qué está llegando del servidor
    console.log('=== DATOS CRUDOS DEL SERVIDOR ===', data);
    
    return data;
  } catch (error) {
    console.error('Error obteniendo resumen de ubicaciones:', error);
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Error al obtener el resumen de ubicaciones'
    };
  }
};

export const moverAExhibicion = async (id_producto: number, cantidad: number = 1): Promise<ApiResponse<MovimientoResponse>> => {
  try {
    const response = await fetch(`${API_URL}/mover-exhibicion`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      },
      body: JSON.stringify({
        id_producto,
        cantidad
      })
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || `Error ${response.status}: ${response.statusText}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error moviendo producto a exhibición:', error);
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Error al mover el producto a exhibición'
    };
  }
};

export const moverABodega = async (id_producto: number, cantidad: number = 1): Promise<ApiResponse<MovimientoResponse>> => {
  try {
    const response = await fetch(`${API_URL}/mover-bodega`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      },
      body: JSON.stringify({
        id_producto,
        cantidad
      })
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || `Error ${response.status}: ${response.statusText}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error moviendo producto a bodega:', error);
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Error al mover el producto a bodega'
    };
  }
};

export const obtenerInventarioUbicacion = async (): Promise<ApiResponse<any[]>> => {
  try {
    const response = await fetch(`${API_URL}/inventario`, {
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
    console.error('Error obteniendo inventario por ubicación:', error);
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Error al obtener el inventario por ubicación'
    };
  }
};

// Agregar esta función al final del archivo ubicaciones.ts

export const redistribuirStock = async (
  id_producto: number,
  cantidad_exhibicion: number,
  cantidad_bodega: number
): Promise<ApiResponse<any>> => {
  try {
    const response = await fetch(`${API_URL}/redistribuir`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      },
      body: JSON.stringify({
        id_producto,
        cantidad_exhibicion,
        cantidad_bodega
      })
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || `Error ${response.status}: ${response.statusText}`);
    }

    const data = await response.json();
    console.log('=== REDISTRIBUCIÓN EXITOSA ===', data);
    return data;
  } catch (error) {
    console.error('Error redistribuyendo stock:', error);
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Error al redistribuir el stock'
    };
  }
};
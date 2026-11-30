// services/categorias.ts
import { API_BASE_URL } from "./config";
const API_URL = `${API_BASE_URL}/categorias`;

export interface Categoria {
  id_categoria: number;
  nombre: string;
  descripcion?: string;
}

export interface CrearCategoriaData {
  nombre: string;
  descripcion?: string;
}

export interface ActualizarCategoriaData {
  nombre?: string;
  descripcion?: string;
}

/**
 * Obtener todas las categorías
 */
export const obtenerCategorias = async (): Promise<Categoria[]> => {
  try {
    const res = await fetch(API_URL);
    if (!res.ok) throw new Error("Error al obtener categorías");
    const data = await res.json();
    
    // La API devuelve { success: true, categorias: [...] }
    if (data.success && Array.isArray(data.categorias)) {
      return data.categorias;
    }
    
    // Si por alguna razón no viene en el formato esperado, intentar devolver data directamente
    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.error("Error obteniendo categorías:", error);
    return [];
  }
};

/**
 * Obtener una categoría por ID
 */
export const obtenerCategoriaPorId = async (id: number): Promise<{success: boolean; categoria?: Categoria; message?: string}> => {
  try {
    const res = await fetch(`${API_URL}/${id}`);
    if (!res.ok) throw new Error("Error al obtener categoría");
    return await res.json();
  } catch (error) {
    console.error("Error al obtener categoría:", error);
    return { success: false, message: "Error al conectar con el servidor" };
  }
};

/**
 * Crear una nueva categoría
 */
export const crearCategoria = async (categoria: CrearCategoriaData): Promise<{success: boolean; categoria?: Categoria; message?: string}> => {
  try {
    const res = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(categoria),
    });
    
    if (!res.ok) throw new Error("Error al crear categoría");
    return await res.json();
  } catch (error) {
    console.error("Error al crear categoría:", error);
    return { success: false, message: "Error al conectar con el servidor" };
  }
};

/**
 * Actualizar una categoría existente
 */
export const actualizarCategoria = async (
  id: number,
  campos: ActualizarCategoriaData
): Promise<{success: boolean; categoria?: Categoria; message?: string}> => {
  try {
    const res = await fetch(`${API_URL}/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(campos),
    });
    
    if (!res.ok) throw new Error("Error al actualizar categoría");
    return await res.json();
  } catch (error) {
    console.error("Error al actualizar categoría:", error);
    return { success: false, message: "Error al conectar con el servidor" };
  }
};

/**
 * Eliminar una categoría
 */
export const eliminarCategoria = async (id: number): Promise<{success: boolean; message?: string}> => {
  try {
    const res = await fetch(`${API_URL}/${id}`, {
      method: "DELETE",
    });
    
    if (!res.ok) throw new Error("Error al eliminar categoría");
    return await res.json();
  } catch (error) {
    console.error("Error al eliminar categoría:", error);
    return { success: false, message: "Error al conectar con el servidor" };
  }
};

/**
 * Obtener productos por categoría
 */
export const obtenerProductosPorCategoria = async (id: number): Promise<{success: boolean; productos?: any[]; message?: string}> => {
  try {
    const res = await fetch(`${API_URL}/${id}/productos`);
    if (!res.ok) throw new Error("Error al obtener productos por categoría");
    return await res.json();
  } catch (error) {
    console.error("Error al obtener productos por categoría:", error);
    return { success: false, message: "Error al conectar con el servidor" };
  }
};
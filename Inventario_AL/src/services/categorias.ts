const API_URL = "http://localhost:5000/api/categorias";

/**
 * Obtener todas las categorías
 */
export const obtenerCategorias = async () => {
  try {
    const res = await fetch(API_URL);
    if (!res.ok) throw new Error("Error al obtener categorías");
    return await res.json();
  } catch (error) {
    console.error("Error obteniendo categorías:", error);
    return [];
  }
};

/**
 * Obtener una categoría por ID
 */
export const obtenerCategoriaPorId = async (id: number) => {
  try {
    const res = await fetch(`${API_URL}/${id}`);
    return await res.json();
  } catch (error) {
    console.error("Error al obtener categoría:", error);
    return { success: false, message: "Error al conectar con el servidor" };
  }
};

/**
 * Crear una nueva categoría
 */
export const crearCategoria = async (categoria: {
  nombre: string;
  descripcion?: string;
}) => {
  try {
    const res = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(categoria),
    });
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
  campos: { nombre?: string; descripcion?: string }
) => {
  try {
    const res = await fetch(`${API_URL}/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(campos),
    });
    return await res.json();
  } catch (error) {
    console.error("Error al actualizar categoría:", error);
    return { success: false, message: "Error al conectar con el servidor" };
  }
};

/**
 * Eliminar una categoría
 */
export const eliminarCategoria = async (id: number) => {
  try {
    const res = await fetch(`${API_URL}/${id}`, {
      method: "DELETE",
    });
    return await res.json();
  } catch (error) {
    console.error("Error al eliminar categoría:", error);
    return { success: false, message: "Error al conectar con el servidor" };
  }
};

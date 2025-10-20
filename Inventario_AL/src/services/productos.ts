const API_URL = "http://localhost:5000/api/productos";

/**
 * Crear nuevo producto (usando FormData)
 */
export const crearProducto = async (producto: FormData) => {
  try {
    const res = await fetch(API_URL, {
      method: "POST",
      body: producto, 
    });

    if (!res.ok) throw new Error("Error al crear producto");
    return await res.json();
  } catch (error) {
    console.error("Error creando producto:", error);
    return { success: false, message: "Error de conexión con el servidor" };
  }
}

/**
 * Obtener todos los productos
 */
export const obtenerProductos = async () => {
  try {
    const res = await fetch(API_URL);
    return await res.json();
  } catch (error) {
    console.error("Error al obtener productos:", error);
    return { success: false, message: "Error al conectar con el servidor" };
  }
}

/**
 * Obtener producto por ID
 */
export const obtenerProductoPorId = async (id: number) => {
  try {
    const res = await fetch(`${API_URL}/${id}`);
    return await res.json();
  } catch (error) {
    console.error("Error al obtener producto:", error);
    return { success: false, message: "Error al conectar con el servidor" };
  }
}

/**
 * Actualizar producto
 */
export const actualizarProducto = async (id: number, producto: FormData) => {
  try {
    const res = await fetch(`${API_URL}/${id}`, {
      method: "PUT",
      body: producto, 
    });

    if (!res.ok) throw new Error("Error al actualizar producto");
    return await res.json();
  } catch (error) {
    console.error("Error al actualizar producto:", error);
    return { success: false, message: "Error al conectar con el servidor" };
  }
};

/**
 * Ajustar stock (incrementar o reducir)
 */
export const ajustarStock = async (id: number, delta: number) => {
  try {
    const res = await fetch(`${API_URL}/${id}/stock`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ delta }),
    });
    return await res.json();
  } catch (error) {
    console.error("Error al ajustar stock:", error);
    return { success: false, message: "Error al conectar con el servidor" };
  }
}

/**
 * Eliminar producto
 */
export const eliminarProducto = async (id: number) => {
  try {
    const res = await fetch(`${API_URL}/${id}`, {
      method: "DELETE",
    });
    return await res.json();
  } catch (error) {
    console.error("Error al eliminar producto:", error);
    return { success: false, message: "Error al conectar con el servidor" };
  }
}

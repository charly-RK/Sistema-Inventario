const API_URL = "http://localhost:5000/api/auth";

export const registroUsuario = async (nombre: string, correo: string, contraseña: string) => {
  try {
    const res = await fetch(`${API_URL}/registro`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nombre, correo, contraseña }),
    });
    return await res.json(); 
  } catch (error) {
    console.error(error);
    return { success: false, message: 'Error en la conexión con el servidor' };
  }
};

export const loginUsuario = async (correo: string, contraseña: string) => {
  try {
    const res = await fetch(`${API_URL}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ correo, contraseña }),
    });
    return await res.json(); 
  } catch (error) {
    console.error(error);
    return { success: false, message: 'Error en la conexión con el servidor' };
  }
};


export const getUsuarioActual = () => {
  try {
    const usuarioStr = localStorage.getItem("usuario");
    if (!usuarioStr) return null;
    return JSON.parse(usuarioStr);
  } catch (error) {
    console.error("Error al obtener usuario del localStorage:", error);
    return null;
  }
};

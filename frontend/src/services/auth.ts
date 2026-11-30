import { secureStorage } from '../utils/storage';

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";
const API_URL = API_BASE.endsWith("/api") ? `${API_BASE}/auth` : `${API_BASE}/api/auth`;

// Interfaces para TypeScript
export interface Usuario {
  id_usuario: number;
  nombre: string;
  correo: string;
  id_rol: number;
  rol_nombre: string;
  permisos: any;
  estado: boolean;
  telefono?: string;
  direccion?: string;
  modo_oscuro: boolean;
  fecha_registro: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  token?: string;
  usuario?: Usuario;
}

export interface RegistroData {
  nombre: string;
  correo: string;
  contraseña: string;
  telefono?: string;
  direccion?: string;
}

export const registroUsuario = async (datos: RegistroData): Promise<AuthResponse> => {
  try {
    const res = await fetch(`${API_URL}/registro`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(datos),
    });

    const data = await res.json();

    if (!res.ok) {
      console.warn("Registro fallido:", data.message);
    }

    return data;
  } catch (error) {
    console.error("Error en registro:", error);
    return {
      success: false,
      message: 'Error en la conexión con el servidor'
    };
  }
};

export const loginUsuario = async (correo: string, contraseña: string): Promise<AuthResponse> => {
  try {
    const res = await fetch(`${API_URL}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ correo, contraseña }),
    });

    const data = await res.json();

    if (!res.ok) {
      console.warn("Login fallido:", data.message);
    }

    // Guardar token y usuario CIFRADOS si el login fue exitoso
    if (data.success && data.token && data.usuario) {
      secureStorage.setItem("token", data.token);
      secureStorage.setItem("usuario", data.usuario);

      // También guardar información del rol por separado para fácil acceso (cifrado)
      secureStorage.setItem("rol", data.usuario.rol_nombre);
      secureStorage.setItem("permisos", data.usuario.permisos || {});
    }

    return data;
  } catch (error) {
    console.error("Error en login:", error);
    return {
      success: false,
      message: "Error en la conexión con el servidor"
    };
  }
};

export const getUsuarioActual = (): Usuario | null => {
  try {
    const usuario = secureStorage.getItem("usuario");
    return usuario;
  } catch (error) {
    console.error("Error al obtener usuario del almacenamiento cifrado:", error);
    return null;
  }
};

export const getToken = (): string | null => {
  return secureStorage.getItem("token");
};

export const getRol = (): string | null => {
  return secureStorage.getItem("rol");
};

export const getPermisos = (): any => {
  try {
    const permisos = secureStorage.getItem("permisos");
    return permisos || {};
  } catch (error) {
    console.error("Error al obtener permisos:", error);
    return {};
  }
};

export const tienePermiso = (modulo: string, accion: string): boolean => {
  const permisos = getPermisos();
  return permisos[modulo]?.includes(accion) || false;
};

export const esAdministrador = (): boolean => {
  return getRol() === 'administrador';
};

export const esEmpleado = (): boolean => {
  return getRol() === 'empleado';
};

export const esCliente = (): boolean => {
  return getRol() === 'cliente';
};

export const solicitarRecuperacion = async (correo: string): Promise<{ success: boolean; message: string }> => {
  try {
    const res = await fetch(`${API_URL}/solicitar-recuperacion`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ correo }),
    });
    return await res.json();
  } catch (error) {
    console.error("Error solicitarRecuperacion:", error);
    return {
      success: false,
      message: "Error en la conexión con el servidor"
    };
  }
};

export const resetPassword = async (token: string, nuevaContraseña: string): Promise<{ success: boolean; message: string }> => {
  try {
    const res = await fetch(`${API_URL}/reset-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, nuevaContraseña }),
    });
    return await res.json();
  } catch (error) {
    console.error("Error resetPassword:", error);
    return {
      success: false,
      message: "Error en la conexión con el servidor"
    };
  }
};

export const logout = (): void => {
  // Remover todos los items de autenticación cifrados
  secureStorage.removeItem("token");
  secureStorage.removeItem("usuario");
  secureStorage.removeItem("rol");
  secureStorage.removeItem("permisos");

  // NO redirigir aquí - la redirección la maneja el componente que llama a logout()
};

export const cambiarContrasena = async (currentPassword: string, newPassword: string): Promise<AuthResponse> => {
  try {
    const token = getToken();
    if (!token) {
      return { success: false, message: "No hay sesión activa" };
    }

    const res = await fetch(`${API_URL}/change-password`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      },
      body: JSON.stringify({ currentPassword, newPassword }),
    });

    return await res.json();
  } catch (error) {
    console.error("Error cambiarContrasena:", error);
    return {
      success: false,
      message: "Error en la conexión con el servidor"
    };
  }
};

export const actualizarPerfil = async (datos: Partial<Usuario>): Promise<AuthResponse> => {
  try {
    const token = getToken();
    if (!token) {
      return { success: false, message: "No hay sesión activa" };
    }

    const res = await fetch(`${API_URL}/perfil`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      },
      body: JSON.stringify(datos),
    });

    const data = await res.json();

    if (data.success && data.usuario) {
      // Actualizar almacenamiento cifrado con los nuevos datos
      secureStorage.setItem("usuario", data.usuario);
    }

    return data;
  } catch (error) {
    console.error("Error actualizarPerfil:", error);
    return {
      success: false,
      message: "Error en la conexión con el servidor"
    };
  }
};

export const cambiarModoOscuro = async (modoOscuro: boolean): Promise<AuthResponse> => {
  try {
    const token = getToken();
    if (!token) {
      return { success: false, message: "No hay sesión activa" };
    }

    const res = await fetch(`${API_URL}/modo-oscuro`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      },
      body: JSON.stringify({ modo_oscuro: modoOscuro }),
    });

    const data = await res.json();

    if (data.success && data.usuario) {
      // Actualizar almacenamiento cifrado
      secureStorage.setItem("usuario", data.usuario);
    }

    return data;
  } catch (error) {
    console.error("Error cambiarModoOscuro:", error);
    return {
      success: false,
      message: "Error en la conexión con el servidor"
    };
  }
};

// Interceptor para requests autenticados
export const fetchAutenticado = async (url: string, options: RequestInit = {}) => {
  const token = getToken();

  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
    ...(token && { 'Authorization': `Bearer ${token}` })
  };

  try {
    const response = await fetch(url, {
      ...options,
      headers
    });

    // Si el token expiró, hacer logout
    if (response.status === 401) {
      logout();
      throw new Error('Sesión expirada');
    }

    return response;
  } catch (error) {
    if (error instanceof Error && error.message === 'Sesión expirada') {
      throw error;
    }
    console.error('Error en fetch autenticado:', error);
    throw new Error('Error de conexión');
  }
};

// Verificar si el usuario está autenticado
export const estaAutenticado = (): boolean => {
  const token = getToken();
  const usuario = getUsuarioActual();

  if (!token || !usuario) {
    return false;
  }

  // Verificar si el token está expirado (opcional)
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return payload.exp > Date.now() / 1000;
  } catch {
    return false;
  }
};
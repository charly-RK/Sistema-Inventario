import axios from "axios";

import { API_BASE_URL } from "./config";
const API_URL = `${API_BASE_URL}/usuarios`;

export interface Usuario {
  id_usuario: number;
  nombre: string;
  correo: string;
  id_rol: number;
  rol_nombre: string;
  fecha_registro?: string;
  estado?: boolean;
  telefono?: string;
  direccion?: string;
  modo_oscuro?: boolean;
}

export interface Rol {
  id_rol: number;
  nombre: string;
  descripcion?: string;
}

export interface CrearUsuarioData {
  nombre: string;
  correo: string;
  contraseña: string;
  id_rol: number;
  telefono?: string;
  direccion?: string;
}

export interface ActualizarUsuarioData {
  nombre?: string;
  correo?: string;
  id_rol?: number;
  estado?: boolean;
  telefono?: string;
  direccion?: string;
}

// Obtener todos los usuarios
export const obtenerUsuarios = async (): Promise<Usuario[]> => {
  try {
    const res = await axios.get(API_URL);
    return res.data;
  } catch (error: any) {
    const mensaje = error.response?.data?.message || "No se pudo obtener la lista de usuarios.";
    throw new Error(mensaje);
  }
};

// Obtener un usuario por ID
export const obtenerUsuarioPorId = async (id: number): Promise<Usuario> => {
  try {
    const res = await axios.get(`${API_URL}/${id}`);
    return res.data;
  } catch (error: any) {
    const mensaje = error.response?.data?.message || "No se pudo obtener la información del usuario.";
    throw new Error(mensaje);
  }
};

// Obtener todos los roles disponibles
export const obtenerRoles = async (): Promise<Rol[]> => {
  try {
    const res = await axios.get(`${API_URL}/roles`);
    return res.data;
  } catch (error: any) {
    const mensaje = error.response?.data?.message || "No se pudo obtener la lista de roles.";
    throw new Error(mensaje);
  }
};

// Crear nuevo usuario
export const crearUsuario = async (usuario: CrearUsuarioData) => {
  try {
    const res = await axios.post(API_URL, usuario);
    return res.data;
  } catch (error: any) {
    const mensaje = error.response?.data?.message || "Error al intentar crear el usuario.";
    throw new Error(mensaje);
  }
};

// Actualizar usuario
export const actualizarUsuario = async (id: number, usuario: ActualizarUsuarioData) => {
  try {
    const res = await axios.put(`${API_URL}/${id}`, usuario);
    return res.data;
  } catch (error: any) {
    const mensaje = error.response?.data?.message || "Error al intentar actualizar el usuario.";
    throw new Error(mensaje);
  }
};

// Eliminar usuario
export const eliminarUsuario = async (id: number) => {
  try {
    const res = await axios.delete(`${API_URL}/${id}`);
    return res.data;
  } catch (error: any) {
    const mensaje = error.response?.data?.message || "No se pudo eliminar el usuario.";
    throw new Error(mensaje);
  }
};

// Obtener actividad reciente del usuario
export const obtenerActividadUsuario = async (id: number) => {
  try {
    const res = await axios.get(`${API_URL}/${id}/actividad`);
    return res.data;
  } catch (error: any) {
    console.error("Error al obtener actividad:", error);
    return [];
  }
};

// Generar contraseña aleatoria
export const generarContraseña = (): string => {
  const longitud = 12;
  const caracteres = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';
  let contraseña = '';
  for (let i = 0; i < longitud; i++) {
    contraseña += caracteres.charAt(Math.floor(Math.random() * caracteres.length));
  }
  return contraseña;
};

// Función auxiliar para verificar si un usuario es administrador
export const esAdministrador = (usuario: Usuario): boolean => {
  return usuario.rol_nombre === 'administrador';
};

// Función auxiliar para verificar si un usuario es empleado
export const esEmpleado = (usuario: Usuario): boolean => {
  return usuario.rol_nombre === 'empleado';
};

// Función auxiliar para verificar si un usuario es cliente
export const esCliente = (usuario: Usuario): boolean => {
  return usuario.rol_nombre === 'cliente';
};

// Función para obtener el nombre del rol por ID (útil para selects)
export const obtenerNombreRol = (roles: Rol[], idRol: number): string => {
  const rol = roles.find(r => r.id_rol === idRol);
  return rol ? rol.nombre : 'Desconocido';
};

// Función para filtrar usuarios por rol
export const filtrarUsuariosPorRol = (usuarios: Usuario[], rolNombre: string): Usuario[] => {
  return usuarios.filter(usuario => usuario.rol_nombre === rolNombre);
};

// Función para obtener estadísticas de usuarios por rol
export const obtenerEstadisticasUsuarios = (usuarios: Usuario[]) => {
  const estadisticas = {
    total: usuarios.length,
    administradores: usuarios.filter(u => u.rol_nombre === 'administrador').length,
    empleados: usuarios.filter(u => u.rol_nombre === 'empleado').length,
    clientes: usuarios.filter(u => u.rol_nombre === 'cliente').length,
    activos: usuarios.filter(u => u.estado).length,
    inactivos: usuarios.filter(u => !u.estado).length
  };

  return estadisticas;
};
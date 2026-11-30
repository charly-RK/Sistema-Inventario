import axios from "axios";

import { API_BASE_URL } from "./config";
const API_URL = `${API_BASE_URL}/notificaciones`;

export interface Notificacion {
  id_notificacion: number;
  id_usuario: number;
  mensaje: string;
  tipo: string;
  leida: boolean;
  fecha: string;
}

// Obtener todas las notificaciones de un usuario
export const obtenerNotificaciones = async (idUsuario: number) => {
  try {
    const res = await axios.get(`${API_URL}/${idUsuario}`);
    return res.data.notificaciones || [];
  } catch (error: any) {
    console.error("Error al obtener notificaciones:", error.response?.data || error.message);
    return [];
  }
};

// Obtener notificaciones no leídas de un usuario
export const obtenerNotificacionesNoLeidas = async (idUsuario: number) => {
  try {
    const res = await axios.get(`${API_URL}/${idUsuario}/no-leidas`);
    return res.data.notificaciones || [];
  } catch (error: any) {
    console.error("Error al obtener notificaciones no leídas:", error.response?.data || error.message);
    return [];
  }
};

// Marcar notificación como leída
export const marcarComoLeida = async (idNotificacion: number, idUsuario: number) => {
  try {
    const res = await axios.put(`${API_URL}/${idNotificacion}/leida/${idUsuario}`);
    return res.data;
  } catch (error: any) {
    console.error("Error al marcar notificación como leída:", error.response?.data || error.message);
    throw error;
  }
};

// Marcar todas las notificaciones como leídas
export const marcarTodasComoLeidas = async (idUsuario: number) => {
  try {
    const res = await axios.put(`${API_URL}/${idUsuario}/marcar-todas`);
    return res.data;
  } catch (error: any) {
    console.error("Error al marcar todas como leídas:", error.response?.data || error.message);
    throw error;
  }
};

// Verificar stock bajo manualmente (o al login)
export const verificarStockBajo = async () => {
  try {
    const res = await axios.post(`${API_URL}/verificar-stock`);
    return res.data;
  } catch (error: any) {
    console.error("Error al verificar stock bajo:", error.response?.data || error.message);
    return { success: false, message: error.message };
  }
};



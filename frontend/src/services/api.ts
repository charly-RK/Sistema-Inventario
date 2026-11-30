const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";
const API_URL = API_BASE.endsWith("/api") ? API_BASE : `${API_BASE}/api`;

export const registerUser = async (data: {
  nombre: string;
  correo: string;
  contraseña?: string;
  contrasena?: string;
}) => {
  const payload = {
    ...data,
    contraseña: data.contraseña || data.contrasena,
    contrasena: data.contrasena || data.contraseña,
  };
  const res = await fetch(`${API_URL}/auth/registro`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return res.json();
};

export const loginUser = async (data: {
  correo: string;
  contraseña?: string;
  contrasena?: string;
}) => {
  const payload = {
    ...data,
    contraseña: data.contraseña || data.contrasena,
    contrasena: data.contrasena || data.contraseña,
  };
  const res = await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return res.json(); 
};

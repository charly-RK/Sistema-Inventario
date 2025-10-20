const API_URL = "http://localhost:5000/api";

export const registerUser = async (data: {
  nombre: string;
  correo: string;
  contraseña: string;
}) => {
  const res = await fetch(`${API_URL}/auth/registro`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return res.json(); // aquí ya obtienes { message, token, usuario }
};

export const loginUser = async (data: { correo: string; contraseña: string }) => {
  const res = await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return res.json(); // aquí ya obtienes { message, token, usuario }
};

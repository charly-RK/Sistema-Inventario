import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { loginUsuario } from "../../services/auth";
import { toast } from "react-toastify";
import ToastService from "@/services/toast";

export default function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mensaje, setMensaje] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMensaje("");

    const data = await loginUsuario(email, password);
    console.log("Login response:", data);

    if (data.success && data.token) {
      localStorage.setItem("token", data.token);
      localStorage.setItem("usuario", JSON.stringify(data.usuario));


      ToastService.success(`Bienvenido, ${data.usuario.nombre}! 👋`);

      // Redirigir después de un corto delay
      setTimeout(() => {
        navigate("/dashboard");
      }, 1000);
    } else {
      toast.error(data.message || "Error al iniciar sesión");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Correo electrónico
        </label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="tuemail@correo.com"
          className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-black"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">
          Contraseña
        </label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="********"
          className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-black"
          required
        />
      </div>

      {mensaje && (
        <p className="text-red-500 font-medium text-center mt-2">{mensaje}</p>
      )}

      <button
        type="submit"
        className="w-full bg-gradient-to-r from-blue-600 to-indigo-700 text-white py-3 rounded-lg hover:from-blue-700 hover:to-indigo-800 transition"
      >
        Iniciar Sesión
      </button>
    </form>
  );
}

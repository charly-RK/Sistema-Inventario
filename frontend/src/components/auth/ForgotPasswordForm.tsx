// src/components/auth/ForgotPasswordForm.tsx
import React, { useState } from "react";
import { solicitarRecuperacion } from "../../services/auth";
import ToastService from "@/services/toast";

export default function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [enviando, setEnviando] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMensaje("");
    setEnviando(true);

    const res = await solicitarRecuperacion(email);
    setEnviando(false);

    if (res.success) {
      setMensaje("Si el correo está registrado, recibirás un enlace.");
      ToastService.success("Correo de recuperación enviado (si existe la cuenta).");
    } else {
      setMensaje(res.message || "Error al enviar correo.");
      ToastService.error(res.message || "Error al enviar correo.");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-md">
        <form onSubmit={handleSubmit} className="space-y-6 p-8 bg-white rounded-xl shadow-sm border border-gray-100">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Recuperar contraseña</h2>
            <p className="text-gray-600 text-sm">
              Te enviaremos un enlace para restablecer tu contraseña
            </p>
          </div>

          <div className="space-y-2">
            <label htmlFor="email" className="block text-sm font-medium text-gray-700">
              Correo electrónico
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200 placeholder:text-gray-400 disabled:bg-gray-50 disabled:cursor-not-allowed"
              placeholder="tu@correo.com"
              disabled={enviando}
            />
          </div>

          {mensaje && (
            <div className={`p-3 rounded-lg text-sm text-center ${
              mensaje.includes("Error") 
                ? "bg-red-50 text-red-700 border border-red-200" 
                : "bg-blue-50 text-blue-700 border border-blue-200"
            }`}>
              {mensaje}
            </div>
          )}

          <button
            type="submit"
            disabled={enviando}
            className="w-full py-3 px-4 rounded-lg bg-blue-600 hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 text-white font-medium transition-all duration-200 disabled:bg-blue-400 disabled:cursor-not-allowed"
          >
            {enviando ? (
              <div className="flex items-center justify-center">
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                Enviando...
              </div>
            ) : (
              "Enviar enlace de recuperación"
            )}
          </button>

          <div className="text-center">
            <a 
              href="/" 
              className="text-sm text-blue-600 hover:text-blue-800 font-medium transition-colors duration-200"
            >
              ← Volver al inicio de sesión
            </a>
          </div>
        </form>
      </div>
    </div>
  );
}
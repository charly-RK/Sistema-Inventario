import React, { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { resetPassword } from "../../services/auth";
import ToastService from "@/services/toast";
import { Eye, EyeOff } from "lucide-react";

export default function ResetPasswordForm() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") || "";
  const navigate = useNavigate();

  const [password, setPassword] = useState("");
  const [password2, setPassword2] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showPassword2, setShowPassword2] = useState(false);

  useEffect(() => {
    if (!token) {
      setMensaje("Token no provisto. Revisa el enlace en tu correo.");
    }
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;

    if (password.length < 6) {
      setMensaje("La contraseña debe tener al menos 6 caracteres.");
      return;
    }

    if (password !== password2) {
      setMensaje("Las contraseñas no coinciden.");
      return;
    }

    setLoading(true);
    const res = await resetPassword(token, password);
    setLoading(false);

    if (res.success) {
      ToastService.success(" Contraseña actualizada correctamente.");
      setTimeout(() => navigate("/"), 2500);
    } else {
      setMensaje(res.message || "Error al actualizar la contraseña.");
      ToastService.error("No se pudo actualizar la contraseña.");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-md">
        <form
          onSubmit={handleSubmit}
          className="space-y-6 p-8 bg-white rounded-xl shadow-sm border border-gray-100"
        >
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Restablecer contraseña
            </h2>
            <p className="text-gray-600 text-sm">
              Crea una nueva contraseña para tu cuenta
            </p>
          </div>

          {!token && (
            <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg text-yellow-700 text-sm">
              Token no provisto. Revisa el enlace en tu correo.
            </div>
          )}

          {/* Campo de nueva contraseña */}
          <div className="space-y-2">
            <label
              htmlFor="password"
              className="block text-sm font-medium text-gray-700"
            >
              Nueva contraseña
            </label>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors duration-200 placeholder:text-gray-400 disabled:bg-gray-50 disabled:cursor-not-allowed pr-10"
                placeholder="Mínimo 6 caracteres"
                disabled={loading || !token}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-3 flex items-center text-gray-500 hover:text-gray-700"
                tabIndex={-1}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {/* Confirmar contraseña */}
          <div className="space-y-2">
            <label
              htmlFor="password2"
              className="block text-sm font-medium text-gray-700"
            >
              Confirmar contraseña
            </label>
            <div className="relative">
              <input
                id="password2"
                type={showPassword2 ? "text" : "password"}
                value={password2}
                onChange={(e) => setPassword2(e.target.value)}
                required
                minLength={6}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors duration-200 placeholder:text-gray-400 disabled:bg-gray-50 disabled:cursor-not-allowed pr-10"
                placeholder="Repite tu contraseña"
                disabled={loading || !token}
              />
              <button
                type="button"
                onClick={() => setShowPassword2(!showPassword2)}
                className="absolute inset-y-0 right-3 flex items-center text-gray-500 hover:text-gray-700"
                tabIndex={-1}
              >
                {showPassword2 ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {mensaje && (
            <div
              className={`p-3 rounded-lg text-sm text-center ${
                mensaje.includes("Error") ||
                mensaje.includes("no coinciden") ||
                mensaje.includes("6 caracteres")
                  ? "bg-red-50 text-red-700 border border-red-200"
                  : "bg-yellow-50 text-yellow-700 border border-yellow-200"
              }`}
            >
              {mensaje}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || !token}
            className="w-full py-3 px-4 rounded-lg bg-green-600 hover:bg-green-700 focus:ring-2 focus:ring-green-500 focus:ring-offset-2 text-white font-medium transition-all duration-200 disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            {loading ? (
              <div className="flex items-center justify-center">
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                Procesando...
              </div>
            ) : (
              "Actualizar contraseña"
            )}
          </button>

          <div className="text-center">
            <a
              href="/"
              className="text-sm text-green-600 hover:text-green-800 font-medium transition-colors duration-200"
            >
              ← Volver al inicio de sesión
            </a>
          </div>
        </form>
      </div>
    </div>
  );
}

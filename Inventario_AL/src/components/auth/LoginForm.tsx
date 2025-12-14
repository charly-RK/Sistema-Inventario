import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { loginUsuario, getRol } from "../../services/auth";
import { toast } from "react-toastify";
import ToastService from "@/services/toast";
import { Eye, EyeOff, Loader2 } from "lucide-react";

export default function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [bloqueado, setBloqueado] = useState(false);
  const [cargando, setCargando] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMensaje("");
    setBloqueado(false);
    setCargando(true);

    try {
      const data = await loginUsuario(email, password);
      console.log("Login response:", data);

      if (data.success && data.token && data.usuario) {
        // Guardar sesión (ya se hace automáticamente en el servicio)
        ToastService.success(`Bienvenido, ${data.usuario.nombre}! 👋`);

        // Redirigir según el rol del usuario
        const rol = getRol();
        let rutaDestino = "/";

        switch (rol) {
          case 'administrador':
            rutaDestino = "/dashboard";
            break;
          case 'empleado':
            rutaDestino = "/dashboard";
            break;
          case 'cliente':
            rutaDestino = "/dashboard";
            break;
          default:
            rutaDestino = "/";
        }

        // Verificar stock bajo si es administrador
        if (data.usuario.rol_nombre === 'administrador') {
          // Importar dinámicamente para evitar ciclos o problemas de carga
          import('../../services/notificaciones').then(async ({ verificarStockBajo }) => {
            const resStock = await verificarStockBajo();
            if (resStock.success && resStock.productosBajos > 0) {
              ToastService.warning(`⚠️ Atención: Hay ${resStock.productosBajos} productos con stock bajo.`);
            }
          });
        }

        setTimeout(() => navigate(rutaDestino), 1000);
      } else {
        // Mostrar mensaje del backend
        const mensajeError = data.message || "Error al iniciar sesión";
        setMensaje(mensajeError);

        // Si el mensaje indica bloqueo, bloqueamos el formulario temporalmente
        if (mensajeError.includes("Demasiados intentos fallidos") ||
          mensajeError.includes("bloqueado temporalmente")) {
          setBloqueado(true);

          // Extraer tiempo de bloqueo si está disponible
          const match = mensajeError.match(/(\d+)\s*minutos?/);
          if (match) {
            const minutos = match[1];
            setMensaje(`Cuenta bloqueada. Intenta de nuevo en ${minutos} minutos.`);
          }
        }

        toast.error(mensajeError);
      }
    } catch (error) {
      console.error("Error en login:", error);
      setMensaje("Error de conexión con el servidor");
      toast.error("Error de conexión con el servidor");
    } finally {
      setCargando(false);
    }
  };

  const getDestinoPorRol = (rol: string | null): string => {
    switch (rol) {
      case 'administrador':
        return "/admin/registro";
      case 'empleado':
        return "/empleado/registro";
      default:
        return "/registro";
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
          Correo electrónico
        </label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="email@dominio.com"
          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 text-black dark:text-white bg-white dark:bg-gray-700"
          required
          disabled={bloqueado || cargando}
          autoComplete="email"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
          Contraseña
        </label>
        <div className="relative">
          <input
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="********"
            className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 text-black dark:text-white bg-white dark:bg-gray-700 pr-10"
            required
            disabled={bloqueado || cargando}
            autoComplete="current-password"
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 transition-colors"
            disabled={bloqueado || cargando}
          >
            {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
          </button>
        </div>
      </div>

      {mensaje && (
        <div className={`p-3 rounded-lg text-center ${mensaje.includes("bloqueada") || mensaje.includes("Demasiados")
            ? "bg-orange-100 dark:bg-orange-900 text-orange-800 dark:text-orange-200"
            : "bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200"
          }`}>
          <p className="font-medium text-sm">{mensaje}</p>
        </div>
      )}

      <button
        type="submit"
        disabled={bloqueado || cargando}
        className={`w-full py-3 rounded-lg transition flex items-center justify-center gap-2 ${bloqueado
            ? "bg-gray-400 dark:bg-gray-600 cursor-not-allowed"
            : cargando
              ? "bg-blue-500 cursor-wait"
              : "bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-700 hover:to-indigo-800"
          } text-white font-medium`}
      >
        {cargando ? (
          <>
            <Loader2 size={20} className="animate-spin" />
            Iniciando sesión...
          </>
        ) : bloqueado ? (
          "Cuenta bloqueada temporalmente"
        ) : (
          "Iniciar Sesión"
        )}
      </button>

      {/* Enlaces adicionales */}
      <div className="flex flex-col gap-3 text-center mt-4">
        <Link
          to="/forgot-password"
          className="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 transition"
        >
          ¿Olvidaste tu contraseña?
        </Link>


      </div>
    </form>
  );
}
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { registroUsuario } from "../../services/auth";
import { Eye, EyeOff } from "lucide-react";

export default function RegisterForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [isSuccess, setIsSuccess] = useState<boolean | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState({
    level: "",
    color: "",
  });

  const navigate = useNavigate();

  // FUNCION  NIVEL CONTRASEÑA
  const checkPasswordStrength = (pwd: string) => {
    let strength = 0;

    if (pwd.length >= 8) strength += 1; 
    if (/[A-Z]/.test(pwd)) strength += 1; 
    if (/[0-9]/.test(pwd)) strength += 1; 
    if (/[^A-Za-z0-9]/.test(pwd)) strength += 1; 

    if (strength === 0) {
      return { level: "", color: "" };
    } else if (strength <= 2) {
      return { level: "Débil", color: "bg-red-500" };
    } else if (strength === 3) {
      return { level: "Media", color: "bg-yellow-500" };
    } else {
      return { level: "Fuerte", color: "bg-green-500" };
    }
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setPassword(value);
    setPasswordStrength(checkPasswordStrength(value));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMensaje("");
    setIsSuccess(null);

    if (password !== confirmPassword) {
      setMensaje("Las contraseñas no coinciden");
      setIsSuccess(false);
      return;
    }

    const data = await registroUsuario({ 
      nombre: name, 
      correo: email, 
      contraseña: password 
    });
    console.log("Registro response:", data);

    if (data.success) {
      setMensaje("Registro exitoso. Ahora puedes iniciar sesión.");
      setIsSuccess(true);

      setTimeout(() => {
        navigate("/");
      }, 1500);
    } else {
      setMensaje(data.message || "Error al registrar usuario");
      setIsSuccess(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* NOMBRE */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Nombre completo
        </label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Nombre completo"
          className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-black"
          required
        />
      </div>

      {/* CORREO */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Correo electrónico
        </label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="email@.com"
          className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-black"
          required
        />
      </div>

      {/* CONTRASEÑA */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Contraseña
        </label>
        <div className="relative">
          <input
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={handlePasswordChange}
            placeholder="********"
            className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-black pr-10"
            required
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
          >
            {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
          </button>
        </div>

        {/* Indicador visual de fuerza */}
        {password && (
          <div className="mt-2">
            <div className="w-full h-2 bg-gray-200 rounded">
              <div
                className={`h-2 rounded ${passwordStrength.color} transition-all duration-300`}
                style={{
                  width:
                    passwordStrength.level === "Débil"
                      ? "33%"
                      : passwordStrength.level === "Media"
                      ? "66%"
                      : passwordStrength.level === "Fuerte"
                      ? "100%"
                      : "0%",
                }}
              ></div>
            </div>
            <p
              className={`text-sm mt-1 font-medium ${
                passwordStrength.level === "Débil"
                  ? "text-red-500"
                  : passwordStrength.level === "Media"
                  ? "text-yellow-500"
                  : "text-green-500"
              }`}
            >
              Fortaleza: {passwordStrength.level}
            </p>
          </div>
        )}
      </div>

      {/* CONFIRMAR CONTRASEÑA */}
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Confirmar contraseña
        </label>
        <div className="relative">
          <input
            type={showConfirmPassword ? "text" : "password"}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="********"
            className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-black pr-10"
            required
          />
          <button
            type="button"
            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
          >
            {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
          </button>
        </div>
      </div>

      {/* MENSAJE */}
      {mensaje && (
        <p
          className={`text-center font-medium ${
            isSuccess ? "text-green-500" : "text-red-500"
          }`}
        >
          {mensaje}
        </p>
      )}

      {/* BOTON */}
      <button
        type="submit"
        className="w-full bg-gradient-to-r from-blue-600 to-indigo-700 text-white py-3 rounded-lg hover:from-blue-700 hover:to-indigo-800 transition"
      >
        Crear Cuenta
      </button>
    </form>
  );
}
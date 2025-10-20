import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { User, Calendar, Mail, BadgeCheck } from "lucide-react";
import { useEffect, useState } from "react";

export default function Profile() {
  const [usuario, setUsuario] = useState<any>(null);
  const [loginTime, setLoginTime] = useState<string>("");

  useEffect(() => {
    // Obtener info del usuario del localStorage o API
    const token = localStorage.getItem("token");
    if (token) {
      const userData = JSON.parse(localStorage.getItem("usuario") || "{}");
      setUsuario(userData);

      // Guardar hora de ingreso
      const ahora = new Date();
      setLoginTime(ahora.toLocaleString());
    }
  }, []);

  if (!usuario) return <p className="p-6">Cargando perfil...</p>;

  return (
    <div className="flex-1 p-6 space-y-6 bg-white dark:bg-gray-900 min-h-screen">
      <div className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight dark:text-white">Perfil de Usuario</h1>
        <p className="text-muted-foreground dark:text-gray-400">
          Información de tu cuenta y actividad reciente
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Info Personal */}
        <Card className="shadow-card">
          <CardHeader className="flex items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Información Personal</CardTitle>
            <User className="h-4 w-4 text-muted-foreground dark:text-gray-400" />
          </CardHeader>
          <CardContent className="space-y-3">
            <p><strong>Nombre:</strong> {usuario.nombre}</p>
            <p><strong>Correo:</strong> {usuario.correo}</p>
            <p><strong>Rol:</strong> {usuario.tipo_usuario}</p>
            <p><strong>Hora de ingreso:</strong> {loginTime}</p>
          </CardContent>
        </Card>

        {/* Estadísticas o badges */}
        <Card className="shadow-card">
          <CardHeader className="flex items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Actividad</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground dark:text-gray-400" />
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-sm">Sesiones iniciadas</p>
              <Badge className="bg-success text-success-foreground">5</Badge>
            </div>
            <div className="flex items-center justify-between">
              <p className="text-sm">Tareas completadas</p>
              <Badge className="bg-primary text-primary-foreground">12</Badge>
            </div>
            <div className="flex items-center justify-between">
              <p className="text-sm">Alertas pendientes</p>
              <Badge className="bg-warning text-warning-foreground">2</Badge>
            </div>
          </CardContent>
        </Card>

        {/* Seguridad y verificación */}
        <Card className="shadow-card">
          <CardHeader className="flex items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Seguridad</CardTitle>
            <BadgeCheck className="h-4 w-4 text-muted-foreground dark:text-gray-400" />
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm">Contraseña segura</p>
            <p className="text-sm">2FA activado</p>
            <p className="text-sm">Último cambio de contraseña: hace 15 días</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

import { Bell, Search, User, CheckCheck } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ThemeToggle } from "@/components/ui/theme-toggle"
import { SidebarTrigger } from "@/components/ui/sidebar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Badge } from "@/components/ui/badge"
import { useNavigate } from "react-router-dom"
import { useEffect, useState } from "react"
import { obtenerNotificacionesNoLeidas, marcarComoLeida, marcarTodasComoLeidas, type Notificacion } from "@/services/notificaciones"
import { getUsuarioActual } from "@/services/auth"
import ToastService from "@/services/toast"

export function Header() {
  const navigate = useNavigate()
  const [notificaciones, setNotificaciones] = useState<Notificacion[]>([])
  const [loading, setLoading] = useState(false)
  const [usuarioActual, setUsuarioActual] = useState<any>(null)

  useEffect(() => {
    const usuario = getUsuarioActual()
    if (usuario) {
      setUsuarioActual(usuario)
      cargarNotificaciones(usuario.id_usuario)
      // Recargar notificaciones cada 5 segundos (tiempo real)
      const interval = setInterval(() => {
        cargarNotificaciones(usuario.id_usuario)
      }, 5000)
      return () => clearInterval(interval)
    }
  }, [])

  const cargarNotificaciones = async (idUsuario: number) => {
    try {
      const notis = await obtenerNotificacionesNoLeidas(idUsuario)
      setNotificaciones(notis)
    } catch (error) {
      console.error("Error al cargar notificaciones:", error)
    }
  }

  const handleMarcarComoLeida = async (idNotificacion: number) => {
    if (!usuarioActual) return
    try {
      await marcarComoLeida(idNotificacion, usuarioActual.id_usuario)
      setNotificaciones((prev) => prev.filter((n) => n.id_notificacion !== idNotificacion))
    } catch (error) {
      console.error("Error al marcar como leída:", error)
    }
  }

  const handleMarcarTodasComoLeidas = async () => {
    if (!usuarioActual) return
    try {
      await marcarTodasComoLeidas(usuarioActual.id_usuario)
      setNotificaciones([])
      ToastService.success("Todas las notificaciones marcadas como leídas")
    } catch (error) {
      console.error("Error al marcar todas como leídas:", error)
    }
  }

  const getTipoColor = (tipo: string) => {
    switch (tipo) {
      case "warning":
        return "bg-yellow-500"
      case "error":
        return "bg-red-500"
      case "success":
        return "bg-green-500"
      default:
        return "bg-blue-500"
    }
  }

  const formatFecha = (fecha: string) => {
    const ahora = new Date()
    const fechaNotif = new Date(fecha)
    const diffMs = ahora.getTime() - fechaNotif.getTime()
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMs / 3600000)
    const diffDays = Math.floor(diffMs / 86400000)

    if (diffMins < 1) return "Ahora"
    if (diffMins < 60) return `Hace ${diffMins} min`
    if (diffHours < 24) return `Hace ${diffHours} hora${diffHours > 1 ? "s" : ""}`
    return `Hace ${diffDays} día${diffDays > 1 ? "s" : ""}`
  }

  const handleLogout = () => {
    localStorage.removeItem("token")
    localStorage.removeItem("usuario")

    navigate("/")
  }

  return (
    <header className="border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
      <div className="flex h-16 items-center gap-4 px-6">
        <SidebarTrigger className="h-8 w-8" />

        <div className="flex-1 flex items-center gap-4">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar productos, marcas, modelos..."
              className="pl-10"
              id=""
              label=""
              value=""
              onChange={() => { }}
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Notificaciones */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="relative">
                <Bell className="h-4 w-4" />
                {notificaciones.length > 0 && (
                  <Badge
                    variant="destructive"
                    className="absolute -top-1 -right-1 h-5 w-5 rounded-full p-0 flex items-center justify-center text-xs"
                  >
                    {notificaciones.length > 9 ? "9+" : notificaciones.length}
                  </Badge>
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-80 max-h-[500px] overflow-y-auto">
              <div className="flex items-center justify-between px-2 py-1.5">
                <DropdownMenuLabel>Notificaciones</DropdownMenuLabel>
                {notificaciones.length > 0 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 text-xs"
                    onClick={handleMarcarTodasComoLeidas}
                  >
                    <CheckCheck className="w-3 h-3 mr-1" />
                    Marcar todas
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-7 text-xs ml-auto"
                  onClick={() => navigate("/notificaciones")}
                >
                  Ver todas
                </Button>
              </div>
              <DropdownMenuSeparator />
              {loading ? (
                <div className="p-4 text-center text-sm text-muted-foreground">
                  Cargando notificaciones...
                </div>
              ) : notificaciones.length === 0 ? (
                <div className="p-4 text-center text-sm text-muted-foreground">
                  No hay notificaciones nuevas
                </div>
              ) : (
                notificaciones.map((notif) => (
                  <DropdownMenuItem
                    key={notif.id_notificacion}
                    className="flex items-start gap-3 p-3 cursor-pointer"
                    onClick={() => {
                      handleMarcarComoLeida(notif.id_notificacion);
                      navigate("/notificaciones");
                    }}
                  >
                    <div className={`w-2 h-2 ${getTipoColor(notif.tipo)} rounded-full mt-2 flex-shrink-0`} />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm break-words">{notif.mensaje}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {formatFecha(notif.fecha)}
                      </p>
                    </div>
                  </DropdownMenuItem>
                ))
              )}
            </DropdownMenuContent>
          </DropdownMenu>

          <ThemeToggle />

          {/* Menú de usuario */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon">
                <User className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Mi Cuenta</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => navigate("/perfil")}>
                Perfil
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => navigate("/configuracion")}>
                Configuración
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={handleLogout}
                className="text-red-500 font-medium cursor-pointer"
              >
                Cerrar sesión
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  )
}

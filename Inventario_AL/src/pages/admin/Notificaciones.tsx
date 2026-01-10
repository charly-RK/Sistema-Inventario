import { useEffect, useState } from "react";
import {
    obtenerNotificaciones,
    marcarComoLeida,
    marcarTodasComoLeidas,
    type Notificacion
} from "@/services/notificaciones";
import { getUsuarioActual } from "@/services/auth";
import { obtenerProductos, type Producto } from "@/services/productos";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCheck, Bell, Filter, Eye } from "lucide-react";
import ToastService from "@/services/toast";
import { useNavigate } from "react-router-dom";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import VerProducto from "../../components/productos/ver-producto";

export default function Notificaciones() {
    const [notificaciones, setNotificaciones] = useState<Notificacion[]>([]);
    const [loading, setLoading] = useState(true);
    const [filtro, setFiltro] = useState<"todas" | "no-leidas">("todas");
    const [openVer, setOpenVer] = useState(false);
    const [productoSeleccionado, setProductoSeleccionado] = useState<Producto | null>(null);
    const navigate = useNavigate();
    const usuario = getUsuarioActual();

    // Paginación
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;

    useEffect(() => {
        if (usuario?.id_usuario) {
            cargarNotificaciones();
        } else {
            setLoading(false);
        }
    }, [usuario?.id_usuario]);

    const cargarNotificaciones = async () => {
        setLoading(true);
        try {
            if (usuario) {
                const data = await obtenerNotificaciones(usuario.id_usuario);
                setNotificaciones(data);
            }
        } catch (error) {
            console.error("Error al cargar notificaciones:", error);
            ToastService.error("Error al cargar notificaciones");
        } finally {
            setLoading(false);
        }
    };

    const handleMarcarComoLeida = async (idNotificacion: number) => {
        if (!usuario) return;
        try {
            await marcarComoLeida(idNotificacion, usuario.id_usuario);
            setNotificaciones(prev =>
                prev.map(n => n.id_notificacion === idNotificacion ? { ...n, leida: true } : n)
            );
        } catch (error) {
            console.error("Error al marcar como leída:", error);
        }
    };

    const handleMarcarTodas = async () => {
        if (!usuario) return;
        try {
            await marcarTodasComoLeidas(usuario.id_usuario);
            setNotificaciones(prev => prev.map(n => ({ ...n, leida: true })));
            ToastService.success("Todas las notificaciones marcadas como leídas");
        } catch (error) {
            console.error("Error al marcar todas:", error);
        }
    };

    const handleVerDetalle = async (notificacion: Notificacion) => {
        // Marcar como leída si no lo está
        if (!notificacion.leida) {
            handleMarcarComoLeida(notificacion.id_notificacion);
        }

        // Intentar extraer el nombre del producto del mensaje
        // Intentar extraer el nombre del producto del mensaje
        // Buscamos texto entre comillas que es lo más fiable
        const match = notificacion.mensaje.match(/["']([^"']+)["']/);
        if (match && match[1]) {
            const nombreProducto = match[1];
            try {
                // Buscar el producto por nombre
                const res = await obtenerProductos();
                if (res.success && res.productos) {
                    const producto = res.productos.find(p => p.nombre === nombreProducto);
                    if (producto) {
                        setProductoSeleccionado(producto);
                        setOpenVer(true);
                    } else {
                        ToastService.error(`No se encontró el producto "${nombreProducto}"`);
                    }
                }
            } catch (error) {
                console.error("Error al buscar producto:", error);
                ToastService.error("Error al cargar detalles del producto");
            }
        } else {
            ToastService.info("No se pudo identificar el producto en la notificación");
        }
    };

    const notificacionesFiltradas = notificaciones.filter(n => {
        if (filtro === "no-leidas") return !n.leida;
        return true;
    });

    const totalPages = Math.ceil(notificacionesFiltradas.length / itemsPerPage);
    const paginatedNotificaciones = notificacionesFiltradas.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );

    const getTipoColor = (tipo: string) => {
        switch (tipo) {
            case "warning": return "text-yellow-600 bg-yellow-50 border-yellow-200";
            case "error": return "text-red-600 bg-red-50 border-red-200";
            case "success": return "text-green-600 bg-green-50 border-green-200";
            default: return "text-blue-600 bg-blue-50 border-blue-200";
        }
    };

    return (
        <div className="flex-1 space-y-6 p-6 bg-gradient-dashboard min-h-screen">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Notificaciones</h1>
                    <p className="text-muted-foreground">
                        Gestiona tus alertas y avisos del sistema
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="outline" size="sm">
                                <Filter className="mr-2 h-4 w-4" />
                                {filtro === "todas" ? "Todas" : "No leídas"}
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => setFiltro("todas")}>
                                Todas
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => setFiltro("no-leidas")}>
                                No leídas
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>

                    <Button onClick={handleMarcarTodas} variant="secondary" size="sm">
                        <CheckCheck className="mr-2 h-4 w-4" />
                        Marcar todas leídas
                    </Button>
                </div>
            </div>

            <Card className="shadow-card">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Bell className="h-5 w-5" />
                        Lista de Notificaciones
                        {notificacionesFiltradas.length > 0 && (
                            <Badge variant="secondary" className="ml-2">
                                {notificacionesFiltradas.length}
                            </Badge>
                        )}
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    {loading ? (
                        <div className="text-center py-8 text-muted-foreground">Cargando notificaciones...</div>
                    ) : notificacionesFiltradas.length === 0 ? (
                        <div className="text-center py-12 text-muted-foreground flex flex-col items-center">
                            <Bell className="h-12 w-12 mb-4 opacity-20" />
                            <p>No tienes notificaciones {filtro === "no-leidas" ? "sin leer" : ""}</p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {paginatedNotificaciones.map((notif) => (
                                <div
                                    key={notif.id_notificacion}
                                    className={`flex items-start gap-4 p-4 rounded-lg border transition-colors ${!notif.leida ? "bg-accent/50 border-accent" : "bg-card border-border"
                                        }`}
                                >
                                    <div className={`mt-1 p-2 rounded-full ${getTipoColor(notif.tipo)}`}>
                                        <Bell className="h-4 w-4" />
                                    </div>

                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-start justify-between gap-2">
                                            <p className={`text-sm font-medium ${!notif.leida ? "text-foreground" : "text-muted-foreground"}`}>
                                                {notif.mensaje}
                                            </p>
                                            <span className="text-xs text-muted-foreground whitespace-nowrap">
                                                {new Date(notif.fecha).toLocaleString()}
                                            </span>
                                        </div>

                                        <div className="mt-3 flex items-center gap-2">
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                className="h-8 text-xs"
                                                onClick={() => handleVerDetalle(notif)}
                                            >
                                                <Eye className="mr-2 h-3 w-3" />
                                                Ver detalles
                                            </Button>

                                            {!notif.leida && (
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    className="h-8 text-xs"
                                                    onClick={() => handleMarcarComoLeida(notif.id_notificacion)}
                                                >
                                                    Marcar como leída
                                                </Button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}

                            {/* Paginación */}
                            {totalPages > 1 && (
                                <div className="flex items-center justify-between pt-4 border-t">
                                    <div className="text-sm text-muted-foreground">
                                        Página {currentPage} de {totalPages}
                                    </div>
                                    <div className="flex gap-2">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                                            disabled={currentPage === 1}
                                        >
                                            Anterior
                                        </Button>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                                            disabled={currentPage === totalPages}
                                        >
                                            Siguiente
                                        </Button>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </CardContent>
            </Card>

            <VerProducto
                open={openVer}
                onOpenChange={setOpenVer}
                producto={productoSeleccionado}
            />
        </div>
    );
}

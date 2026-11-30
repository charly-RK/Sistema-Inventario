import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { User, Calendar, Mail, BadgeCheck, Edit, Phone, MapPin, Shield } from "lucide-react";
import { obtenerUsuarioPorId, obtenerActividadUsuario, actualizarUsuario, type Usuario } from "@/services/usuarios";
import ToastService from "@/services/toast";
import { secureStorage } from "@/utils/storage";
import { ChangePasswordModal } from "@/components/configuracion/change-password-modal";
import { Lock } from "lucide-react";

export default function Profile() {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [actividad, setActividad] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);

  // Estados del feed de actividad
  const [visibleCount, setVisibleCount] = useState(10); // Cargar de 10 en 10 (grupos o items)
  const [selectedDate, setSelectedDate] = useState("");

  // Agrupar actividades por fecha
  const getGroupedActivity = () => {
    const filtered = actividad.filter(item => {
      if (!selectedDate) return true;
      // Convertir ambas a YYYY-MM-DD para comparar
      const itemDate = new Date(item.fecha).toISOString().split('T')[0];
      return itemDate === selectedDate;
    });

    const groups: Record<string, any[]> = {};

    filtered.forEach(item => {
      const date = new Date(item.fecha).toISOString().split('T')[0];
      if (!groups[date]) {
        groups[date] = [];
      }
      groups[date].push(item);
    });

    // Ordenar claves (fechas) descendente (más reciente primero)
    return Object.fromEntries(
      Object.entries(groups).sort((a, b) => b[0].localeCompare(a[0]))
    );
  };

  const groupedActivity = getGroupedActivity();

  // Estado del formulario
  const [formData, setFormData] = useState({
    nombre: "",
    correo: "",
    telefono: "",
    direccion: ""
  });

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    try {
      const storedUser = secureStorage.getItem("usuario") || {};
      if (storedUser.id_usuario) {
        const [userData, actividadData] = await Promise.all([
          obtenerUsuarioPorId(storedUser.id_usuario),
          obtenerActividadUsuario(storedUser.id_usuario)
        ]);

        setUsuario(userData);
        setActividad(actividadData);
        setFormData({
          nombre: userData.nombre,
          correo: userData.correo,
          telefono: userData.telefono || "",
          direccion: userData.direccion || ""
        });
      }
    } catch (error) {
      ToastService.error("Error al cargar perfil");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async () => {
    if (!usuario) return;

    try {
      await actualizarUsuario(usuario.id_usuario, formData);
      ToastService.success("Perfil actualizado correctamente");
      setIsEditing(false);
      cargarDatos(); // Recargar para asegurar datos frescos
    } catch (error) {
      ToastService.error("Error al actualizar perfil");
    }
  };

  if (loading) return <div className="p-6 text-center">Cargando perfil...</div>;
  if (!usuario) return <div className="p-6 text-center">No se encontró información del usuario</div>;

  return (
    <div className="flex-1 p-6 space-y-6 bg-gradient-dashboard min-h-screen">
      <div className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight">Perfil de Usuario</h1>
        <p className="text-muted-foreground">
          Gestiona tu información personal y revisa tu actividad reciente
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Columna Izquierda: Info Personal */}
        <div className="md:col-span-1 space-y-6">
          <Card className="shadow-card relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-24 bg-gradient-to-r from-blue-500 to-purple-600 opacity-10"></div>
            <CardHeader className="relative pt-8 pb-2">
              <div className="flex justify-between items-start">
                <div className="flex flex-col items-center w-full">
                  <div className="h-24 w-24 rounded-full bg-primary/10 flex items-center justify-center mb-4 border-4 border-white shadow-sm">
                    <User className="h-12 w-12 text-primary" />
                  </div>
                  <CardTitle className="text-xl text-center">{usuario.nombre}</CardTitle>
                  <Badge variant="secondary" className="mt-2">
                    {usuario.rol_nombre}
                  </Badge>
                </div>

                <Dialog open={isEditing} onOpenChange={setIsEditing}>
                  <DialogTrigger asChild>
                    <Button variant="ghost" size="icon" className="absolute top-4 right-4">
                      <Edit className="h-4 w-4" />
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Editar Perfil</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <div className="space-y-2">
                        <Label htmlFor="nombre">Nombre Completo</Label>
                        <Input
                          id="nombre"
                          value={formData.nombre}
                          onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="correo">Correo Electrónico</Label>
                        <Input
                          id="correo"
                          type="email"
                          value={formData.correo}
                          onChange={(e) => setFormData({ ...formData, correo: e.target.value })}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="telefono">Teléfono</Label>
                        <Input
                          id="telefono"
                          value={formData.telefono}
                          onChange={(e) => setFormData({ ...formData, telefono: e.target.value })}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="direccion">Dirección</Label>
                        <Input
                          id="direccion"
                          value={formData.direccion}
                          onChange={(e) => setFormData({ ...formData, direccion: e.target.value })}
                        />
                      </div>

                      <div className="bg-muted/50 p-3 rounded-md mt-4">
                        <p className="text-xs text-muted-foreground flex items-center gap-2">
                          <Shield className="h-3 w-3" />
                          El rol de usuario ({usuario.rol_nombre}) no se puede modificar.
                        </p>
                      </div>
                    </div>
                    <DialogFooter>
                      <Button variant="outline" onClick={() => setIsEditing(false)}>Cancelar</Button>
                      <Button onClick={handleUpdate}>Guardar Cambios</Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent className="space-y-4 pt-4">
              <div className="flex items-center gap-3 text-sm">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <span className="truncate">{usuario.correo}</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <span>{usuario.telefono || "No registrado"}</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <MapPin className="h-4 w-4 text-muted-foreground" />
                <span>{usuario.direccion || "No registrada"}</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span>Miembro desde: {new Date(usuario.fecha_registro || "").toLocaleDateString()}</span>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-card">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Shield className="h-4 w-4" />
                Seguridad
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span>Estado de cuenta</span>
                <Badge variant={usuario.estado ? "default" : "destructive"}>
                  {usuario.estado ? "Activo" : "Inactivo"}
                </Badge>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span>ID Usuario</span>
                <span className="font-mono text-muted-foreground">#{usuario.id_usuario}</span>
              </div>
            </CardContent>
            <div className="px-6 pb-4">
              <Button
                variant="outline"
                className="w-full gap-2"
                onClick={() => setShowPasswordModal(true)}
              >
                <Lock className="h-4 w-4" />
                Cambiar Contraseña
              </Button>
            </div>
          </Card>
        </div>

        {/* Columna Derecha: Actividad */}
        <div className="md:col-span-2">
          <Card className="shadow-card h-full">
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle className="flex items-center gap-2">
                <BadgeCheck className="h-5 w-5 text-primary" />
                Actividad Reciente
              </CardTitle>
              <div className="flex items-center gap-2">
                <div className="relative">
                  <Label htmlFor="date-filter" className="sr-only">Filtrar por fecha</Label>
                  <Input
                    id="date-filter"
                    type="date"
                    className="w-[150px] h-8 text-xs"
                    value={selectedDate}
                    onChange={(e) => {
                      setSelectedDate(e.target.value);
                      setVisibleCount(10); // Resetear contador al filtrar
                    }}
                  />
                </div>
                {selectedDate && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 px-2"
                    onClick={() => {
                      setSelectedDate("");
                      setVisibleCount(10);
                    }}
                  >
                    Limpiar
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent>
              {Object.keys(groupedActivity).length > 0 ? (
                <div className="space-y-6">
                  {Object.entries(groupedActivity).slice(0, visibleCount).map(([date, items]) => (
                    <div key={date} className="relative">
                      <div className="sticky top-0 z-10 bg-background/95 backdrop-blur py-2 mb-4 border-b flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-primary" />
                        <span className="font-semibold text-sm capitalize">
                          {new Date(date).toLocaleDateString("es-ES", { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                        </span>
                        <Badge variant="secondary" className="text-[10px] h-5 px-1.5 min-w-[1.25rem]">
                          {items.length}
                        </Badge>
                      </div>

                      <div className="space-y-6 pl-2">
                        {items.map((item, index) => (
                          <div key={index} className="flex gap-4 relative pb-2 group">
                            {/* Línea vertical conectora */}
                            {index !== items.length - 1 && (
                              <div className="absolute left-[7px] top-2 h-full w-[2px] bg-muted group-hover:bg-primary/20 transition-colors"></div>
                            )}

                            <div className="mt-0.5 relative z-0">
                              <div className="h-4 w-4 rounded-full border-2 border-primary bg-background ring-4 ring-background"></div>
                            </div>

                            <div className="space-y-1 flex-1 pb-4">
                              <div className="flex items-start justify-between gap-2">
                                <p className="text-sm font-medium leading-none text-foreground/90">
                                  {item.descripcion}
                                </p>
                                <span className="text-[10px] text-muted-foreground whitespace-nowrap bg-muted px-1.5 py-0.5 rounded">
                                  {new Date(item.fecha).toLocaleTimeString("es-ES", { hour: '2-digit', minute: '2-digit' })}
                                </span>
                              </div>
                              <div className="flex items-center gap-2 pt-1">
                                <Badge variant="outline" className="text-[10px] uppercase tracking-wider font-semibold border-primary/20 text-primary/80">
                                  {item.tipo}
                                </Badge>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}

                  {/* Botón Ver Más */}
                  {Object.keys(groupedActivity).length > visibleCount && (
                    <div className="pt-4 flex justify-center border-t mt-4">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setVisibleCount(prev => prev + 5)}
                        className="text-muted-foreground hover:text-primary"
                      >
                        Ver más actividad antigua...
                      </Button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-12 text-muted-foreground">
                  <Calendar className="h-12 w-12 mx-auto mb-3 opacity-20" />
                  <p>{selectedDate ? "No hay actividad en esta fecha" : "No hay actividad reciente registrada"}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
      <ChangePasswordModal
        open={showPasswordModal}
        onOpenChange={setShowPasswordModal}
      />
    </div>
  );
}

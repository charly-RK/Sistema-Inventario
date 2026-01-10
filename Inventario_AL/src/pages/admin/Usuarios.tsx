import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, UserPlus, RefreshCw, Copy, Check, Trash, Shield, Search } from "lucide-react";
import {
  obtenerUsuarios,
  crearUsuario,
  generarContraseña,
  type Usuario,
  type CrearUsuarioData,
  eliminarUsuario,
  actualizarUsuario,
  obtenerRoles,
  type Rol
} from "@/services/usuarios";
import ToastService from "@/services/toast";

export default function Usuarios() {
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [roles, setRoles] = useState<Rol[]>([]);
  const [usuariosFiltrados, setUsuariosFiltrados] = useState<Usuario[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [contraseñaGenerada, setContraseñaGenerada] = useState("");
  const [contraseñaCopiada, setContraseñaCopiada] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  // Modal de confirmación de eliminación
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [usuarioAEliminar, setUsuarioAEliminar] = useState<Usuario | null>(null);

  const [nuevoUsuario, setNuevoUsuario] = useState<CrearUsuarioData>({
    nombre: "",
    correo: "",
    contraseña: "",
    id_rol: 0,
  });

  useEffect(() => {
    cargarUsuarios();
    cargarRoles();
  }, []);

  // Efecto para filtrar usuarios cuando cambia el término de búsqueda o la lista de usuarios
  useEffect(() => {
    if (searchTerm.trim() === "") {
      setUsuariosFiltrados(usuarios);
    } else {
      const term = searchTerm.toLowerCase().trim();
      const filtered = usuarios.filter(usuario =>
        usuario.nombre.toLowerCase().includes(term) ||
        usuario.correo.toLowerCase().includes(term) ||
        usuario.rol_nombre.toLowerCase().includes(term)
      );
      setUsuariosFiltrados(filtered);
    }
  }, [searchTerm, usuarios]);

  const cargarUsuarios = async () => {
    try {
      setLoading(true);
      const data = await obtenerUsuarios();
      const usuariosArray = Array.isArray(data) ? data : [];
      setUsuarios(usuariosArray);
      setUsuariosFiltrados(usuariosArray);
    } catch (error: any) {
      ToastService.error("Error al cargar usuarios");
      setUsuarios([]);
      setUsuariosFiltrados([]);
    } finally {
      setLoading(false);
    }
  };

  const cargarRoles = async () => {
    try {
      const data = await obtenerRoles();
      setRoles(data);

      // Establecer el primer rol como valor por defecto
      if (data.length > 0 && !nuevoUsuario.id_rol) {
        setNuevoUsuario(prev => ({ ...prev, id_rol: data[0].id_rol }));
      }
    } catch (error: any) {
      ToastService.error("Error al cargar roles");
    }
  };

  const handleGenerarContraseña = () => {
    const nuevaContraseña = generarContraseña();
    setContraseñaGenerada(nuevaContraseña);
    setNuevoUsuario((prev) => ({ ...prev, contraseña: nuevaContraseña }));
    setContraseñaCopiada(false);
  };

  const handleCopiarContraseña = () => {
    if (contraseñaGenerada) {
      navigator.clipboard.writeText(contraseñaGenerada);
      setContraseñaCopiada(true);
      ToastService.success("Contraseña copiada al portapapeles");
      setTimeout(() => setContraseñaCopiada(false), 2000);
    }
  };

  const validarNombre = (nombre: string) => {
    const regex = /^[A-Za-zÁÉÍÓÚáéíóúÑñ ]+$/;
    return regex.test(nombre);
  };

  // Validar correo
  const validarCorreo = (correo: string) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(correo);
  };

  // Validar contraseña
  const validarContraseña = (contraseña: string) => {
    return contraseña.length >= 6;
  };

  const handleCrearUsuario = async () => {
    // Validar campos obligatorios
    if (!nuevoUsuario.nombre || !nuevoUsuario.correo || !nuevoUsuario.contraseña || !nuevoUsuario.id_rol) {
      ToastService.warning("Complete todos los campos obligatorios");
      return;
    }

    // Validar nombre sin números
    if (!validarNombre(nuevoUsuario.nombre)) {
      ToastService.warning("El nombre solo debe contener letras y espacios");
      return;
    }

    // Validar correo
    if (!validarCorreo(nuevoUsuario.correo)) {
      ToastService.warning("Ingrese un correo electrónico válido");
      return;
    }

    // Validar contraseña segura
    if (!validarContraseña(nuevoUsuario.contraseña)) {
      ToastService.warning("La contraseña debe tener al menos 6 caracteres");
      return;
    }

    try {
      setLoading(true);
      await crearUsuario(nuevoUsuario);
      ToastService.success("Usuario creado correctamente");

      setModalOpen(false);

      // Resetear formulario con el primer rol como valor por defecto
      const primerRol = roles.length > 0 ? roles[0].id_rol : 0;
      setNuevoUsuario({
        nombre: "",
        correo: "",
        contraseña: "",
        id_rol: primerRol,
      });

      setContraseñaGenerada("");
      cargarUsuarios();

    } catch (error: any) {
      ToastService.error(error.response?.data?.message || "Error al crear usuario");
    } finally {
      setLoading(false);
    }
  };

  const getTipoUsuarioBadge = (rolNombre: string) => {
    switch (rolNombre) {
      case "administrador":
        return <Badge className="bg-purple-100 text-purple-800 border-purple-200">Administrador</Badge>;
      case "empleado":
        return <Badge className="bg-blue-100 text-blue-800 border-blue-200">Empleado</Badge>;
      case "cliente":
        return <Badge className="bg-green-100 text-green-800 border-green-200">Cliente</Badge>;
      default:
        return <Badge className="bg-gray-100 text-gray-800 border-gray-200">{rolNombre}</Badge>;
    }
  };

  const getEstadoBadge = (estado: boolean | undefined) => {
    if (estado === undefined) return <Badge className="bg-gray-100 text-gray-800">N/A</Badge>;
    return estado ? (
      <Badge className="bg-green-100 text-green-800 border-green-200">Activo</Badge>
    ) : (
      <Badge className="bg-red-100 text-red-800 border-red-200">Inactivo</Badge>
    );
  };

  const formatFecha = (fecha: string | undefined) => {
    if (!fecha) return "N/A";
    return new Date(fecha).toLocaleDateString("es-ES", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const handleCambiarRol = async (id: number, nuevoRolId: number) => {
    try {
      await actualizarUsuario(id, { id_rol: nuevoRolId });
      ToastService.success("Rol actualizado correctamente");
      cargarUsuarios();
    } catch (error: any) {
      ToastService.error("Error al actualizar rol");
    }
  };

  // Modal de confirmación de eliminación
  const abrirConfirmacionEliminar = (usuario: Usuario) => {
    setUsuarioAEliminar(usuario);
    setConfirmOpen(true);
  };

  const confirmarEliminar = async () => {
    if (!usuarioAEliminar) return;

    try {
      await eliminarUsuario(usuarioAEliminar.id_usuario);
      ToastService.success("Usuario eliminado");
      cargarUsuarios();
    } catch {
      ToastService.error("Error al eliminar usuario");
    } finally {
      setConfirmOpen(false);
      setUsuarioAEliminar(null);
    }
  };

  // Obtener nombre del rol por ID
  const obtenerNombreRol = (idRol: number): string => {
    const rol = roles.find(r => r.id_rol === idRol);
    return rol ? rol.nombre : 'Desconocido';
  };

  return (
    <div className="flex-1 space-y-6 p-6 bg-gradient-dashboard min-h-screen">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Gestión de Usuarios</h1>
          <p className="text-muted-foreground">Administra los usuarios del sistema</p>
        </div>

        <Dialog open={modalOpen} onOpenChange={setModalOpen}>
          <DialogTrigger asChild>
            <Button className="bg-blue-600 hover:bg-blue-700">
              <UserPlus className="w-4 h-4 mr-2" />
              Crear Usuario
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold">Crear Nuevo Usuario</DialogTitle>
            </DialogHeader>

            <div className="space-y-4 mt-4">
              <div>
                <Label htmlFor="nombre">Nombre *</Label>
                <Input
                  id="nombre"
                  value={nuevoUsuario.nombre}
                  onChange={(e) => setNuevoUsuario((prev) => ({ ...prev, nombre: e.target.value }))}
                  placeholder="Nombre completo"
                />
              </div>

              <div>
                <Label htmlFor="correo">Correo Electrónico *</Label>
                <Input
                  id="correo"
                  type="email"
                  value={nuevoUsuario.correo}
                  onChange={(e) => setNuevoUsuario((prev) => ({ ...prev, correo: e.target.value }))}
                  placeholder="correo@ejemplo.com"
                />
              </div>

              <div>
                <Label htmlFor="id_rol">Rol del Usuario *</Label>
                <Select
                  value={nuevoUsuario.id_rol?.toString() || ""}
                  onValueChange={(v) => setNuevoUsuario((prev) => ({ ...prev, id_rol: parseInt(v) }))}
                >
                  <SelectTrigger id="id_rol">
                    <SelectValue placeholder="Selecciona un rol" />
                  </SelectTrigger>
                  <SelectContent>
                    {roles.map((rol) => (
                      <SelectItem key={rol.id_rol} value={rol.id_rol.toString()}>
                        {rol.nombre}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="contraseña">Contraseña *</Label>
                <div className="flex gap-2">
                  <Input
                    id="contraseña"
                    type="text"
                    value={nuevoUsuario.contraseña}
                    onChange={(e) => setNuevoUsuario((prev) => ({ ...prev, contraseña: e.target.value }))}
                    placeholder="Contraseña"
                    className="flex-1"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleGenerarContraseña}
                    title="Generar contraseña aleatoria"
                  >
                    <RefreshCw className="w-4 h-4" />
                  </Button>
                  {contraseñaGenerada && (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleCopiarContraseña}
                      title="Copiar contraseña"
                    >
                      {contraseñaCopiada ? (
                        <Check className="w-4 h-4 text-green-600" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </Button>
                  )}
                </div>
                {contraseñaGenerada && (
                  <p className="text-xs text-gray-500 mt-1">
                    Contraseña generada: {contraseñaGenerada}
                  </p>
                )}
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <Button variant="outline" onClick={() => setModalOpen(false)}>
                  Cancelar
                </Button>
                <Button onClick={handleCrearUsuario} disabled={loading}>
                  {loading ? "Creando..." : "Crear Usuario"}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* ========== CARD DE BÚSQUEDA ========== */}
      <Card className="shadow-card mb-4">
        <CardHeader>
          <CardTitle>Búsqueda</CardTitle>
          <CardDescription>Busca usuarios por nombre, correo o rol</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              id="busqueda"
              placeholder="Escribe para buscar..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      <Card className="shadow-card">
        <CardHeader>
          <CardTitle>Lista de Usuarios</CardTitle>
          {searchTerm && (
            <CardDescription>
              Mostrando resultados para "{searchTerm}"
            </CardDescription>
          )}
        </CardHeader>
        <CardContent>
          {loading && usuarios.length === 0 ? (
            <div className="text-center py-8 text-gray-500">Cargando usuarios...</div>
          ) : (
            <Tabs defaultValue="administradores" className="w-full">
              <TabsList className="grid w-full grid-cols-3 mb-4">
                <TabsTrigger value="administradores">
                  Administradores ({usuariosFiltrados.filter(u => u.rol_nombre === 'administrador').length})
                </TabsTrigger>
                <TabsTrigger value="empleados">
                  Empleados ({usuariosFiltrados.filter(u => u.rol_nombre === 'empleado').length})
                </TabsTrigger>
                <TabsTrigger value="clientes">
                  Clientes ({usuariosFiltrados.filter(u => u.rol_nombre === 'cliente').length})
                </TabsTrigger>
              </TabsList>

              {['administradores', 'empleados', 'clientes'].map((tabValue) => {
                const rolMap: Record<string, string> = {
                  'administradores': 'administrador',
                  'empleados': 'empleado',
                  'clientes': 'cliente'
                };
                const usuariosTab = usuariosFiltrados.filter(u => u.rol_nombre === rolMap[tabValue]);

                return (
                  <TabsContent key={tabValue} value={tabValue}>
                    {usuariosTab.length === 0 ? (
                      <div className="text-center py-8 text-gray-500 border rounded-lg border-dashed">
                        No hay {tabValue} {searchTerm ? 'que coincidan con la búsqueda' : 'registrados'}
                      </div>
                    ) : (
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Nombre</TableHead>
                            <TableHead>Correo</TableHead>
                            <TableHead>Estado</TableHead>
                            <TableHead>Fecha Registro</TableHead>
                            <TableHead>Rol</TableHead>
                            <TableHead>Acciones</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {usuariosTab.map((usuario) => (
                            <TableRow key={usuario.id_usuario} className="hover:bg-muted/50">
                              <TableCell className="font-medium">{usuario.nombre}</TableCell>
                              <TableCell>{usuario.correo}</TableCell>
                              <TableCell>{getEstadoBadge(usuario.estado)}</TableCell>
                              <TableCell>{formatFecha(usuario.fecha_registro)}</TableCell>
                              <TableCell>{getTipoUsuarioBadge(usuario.rol_nombre)}</TableCell>
                              <TableCell>
                                <div className="flex items-center gap-2">
                                  {/* Cambiar Rol */}
                                  <Select
                                    value={usuario.id_rol.toString()}
                                    onValueChange={(v) => handleCambiarRol(usuario.id_usuario, parseInt(v))}
                                  >
                                    <SelectTrigger className="w-[140px]">
                                      <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                      {roles.map((rol) => (
                                        <SelectItem key={rol.id_rol} value={rol.id_rol.toString()}>
                                          {rol.nombre}
                                        </SelectItem>
                                      ))}
                                    </SelectContent>
                                  </Select>

                                  {/* Eliminar */}
                                  <Button
                                    variant="destructive"
                                    size="icon"
                                    title="Eliminar usuario"
                                    onClick={() => abrirConfirmacionEliminar(usuario)}
                                  >
                                    <Trash className="w-4 h-4" />
                                  </Button>
                                </div>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    )}
                  </TabsContent>
                );
              })}
            </Tabs>
          )}
        </CardContent>
      </Card>

      {/* ========== MODAL CONFIRMAR ELIMINAR ========== */}
      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">
              Confirmar eliminación
            </DialogTitle>
          </DialogHeader>

          <p className="text-gray-600">
            ¿Seguro que deseas eliminar al usuario{" "}
            <strong>{usuarioAEliminar?.nombre}</strong>?
          </p>

          <div className="flex justify-end gap-2 mt-6">
            <Button variant="outline" onClick={() => setConfirmOpen(false)}>
              Cancelar
            </Button>
            <Button variant="destructive" onClick={confirmarEliminar}>
              Eliminar
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Plus, Save, Edit, Trash2, FolderOpen, X, AlertTriangle } from "lucide-react"
import { obtenerCategorias, crearCategoria, actualizarCategoria, eliminarCategoria } from "../../services/categorias"
import ToastService from "@/services/toast";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

interface Categoria {
  id_categoria: number
  nombre: string
  descripcion?: string
}

interface FormCategoriasProps {
  onClose: () => void
  onCategoriaCreada?: (categoria: any) => void
  categoriaSeleccionada?: Categoria | null
}

export default function FormCategorias({
  onClose,
  onCategoriaCreada,
  categoriaSeleccionada,
}: FormCategoriasProps) {
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [mostrarFormCategoria, setMostrarFormCategoria] = useState(false);
  const [editandoCategoria, setEditandoCategoria] = useState<Categoria | null>(null);
  const [categoria, setCategoria] = useState({
    nombre: "",
    descripcion: ""
  });
  const [loading, setLoading] = useState(false);
  const [cargandoCategorias, setCargandoCategorias] = useState(false);
  

  const [modalEliminarAbierto, setModalEliminarAbierto] = useState(false);
  const [categoriaAEliminar, setCategoriaAEliminar] = useState<{id: number, nombre: string} | null>(null);


  useEffect(() => {
    cargarCategorias();
  }, []);

  // Si hay una categoría seleccionada para editar, cargar sus datos
  useEffect(() => {
    if (categoriaSeleccionada) {
      setCategoria({
        nombre: categoriaSeleccionada.nombre,
        descripcion: categoriaSeleccionada.descripcion || ""
      });
      setEditandoCategoria(categoriaSeleccionada);
      setMostrarFormCategoria(true);
    }
  }, [categoriaSeleccionada]);

  const cargarCategorias = async () => {
    try {
      setCargandoCategorias(true);
      const data = await obtenerCategorias();
      if (Array.isArray(data)) {
        setCategorias(data);
      }
    } catch (error) {
      console.error("Error cargando categorías:", error);
      ToastService.error("Error al cargar categorías");
    } finally {
      setCargandoCategorias(false);
    }
  };

  // Funciones para gestión de categorías
  const handleCrearCategoria = async () => {
    if (!categoria.nombre.trim()) {
      ToastService.warning("El nombre de la categoría es obligatorio");
      return;
    }

    try {
      setLoading(true);
      const response = await crearCategoria(categoria);
      
      if (response.success) {
        ToastService.success("Categoría creada correctamente");
        setCategoria({ nombre: "", descripcion: "" });
        setMostrarFormCategoria(false);
        await cargarCategorias();
        
        // Notificar que se creó una categoría
        if (response.categoria && onCategoriaCreada) {
          onCategoriaCreada(response.categoria);
        }
      } else {
        ToastService.error(response.message || "Error al crear categoría");
      }
    } catch (error) {
      ToastService.error("Error al crear categoría");
    } finally {
      setLoading(false);
    }
  };

  const handleEditarCategoria = async () => {
    if (!editandoCategoria || !categoria.nombre.trim()) {
      ToastService.warning("El nombre de la categoría es obligatorio");
      return;
    }

    try {
      setLoading(true);
      const response = await actualizarCategoria(editandoCategoria.id_categoria, categoria);
      
      if (response.success) {
        ToastService.success("Categoría actualizada correctamente");
        setCategoria({ nombre: "", descripcion: "" });
        setEditandoCategoria(null);
        setMostrarFormCategoria(false);
        await cargarCategorias();
        
        // Notificar que se actualizó una categoría
        if (response.categoria && onCategoriaCreada) {
          onCategoriaCreada(response.categoria);
        }
      } else {
        ToastService.error(response.message || "Error al actualizar categoría");
      }
    } catch (error) {
      ToastService.error("Error al actualizar categoría");
    } finally {
      setLoading(false);
    }
  };

  // Función para abrir el modal de confirmación
  const abrirModalEliminar = (id: number, nombre: string) => {
    setCategoriaAEliminar({ id, nombre });
    setModalEliminarAbierto(true);
  };

  // Función para cerrar el modal de confirmación
  const cerrarModalEliminar = () => {
    setModalEliminarAbierto(false);
    setCategoriaAEliminar(null);
  };

  // Función para eliminar la categoría después de confirmar
  const handleConfirmarEliminar = async () => {
    if (!categoriaAEliminar) return;

    try {
      const response = await eliminarCategoria(categoriaAEliminar.id);
      
      if (response.success) {
        ToastService.success("Categoría eliminada correctamente");
        await cargarCategorias();
        cerrarModalEliminar();
      } else {
        ToastService.error(response.message || "Error al eliminar categoría");
        cerrarModalEliminar();
      }
    } catch (error) {
      ToastService.error("Error al eliminar categoría");
      cerrarModalEliminar();
    }
  };

  const iniciarCrearCategoria = () => {
    setCategoria({ nombre: "", descripcion: "" });
    setEditandoCategoria(null);
    setMostrarFormCategoria(true);
  };

  const iniciarEditarCategoria = (categoria: Categoria) => {
    setCategoria({
      nombre: categoria.nombre,
      descripcion: categoria.descripcion || ""
    });
    setEditandoCategoria(categoria);
    setMostrarFormCategoria(true);
  };

  const cancelarFormCategoria = () => {
    setMostrarFormCategoria(false);
    setEditandoCategoria(null);
    setCategoria({ nombre: "", descripcion: "" });
    
    // Si estamos editando una categoría específica, cerrar el modal
    if (categoriaSeleccionada) {
      onClose();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editandoCategoria) {
      await handleEditarCategoria();
    } else {
      await handleCrearCategoria();
    }
  };

  return (
    <div className="space-y-6">
      {/* Gestión de Categorías */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FolderOpen className="h-5 w-5" />
            {categoriaSeleccionada ? "Editar Categoría" : "Gestión de Categorías"}
          </CardTitle>
          <CardDescription>
            {categoriaSeleccionada 
              ? "Modifica los datos de la categoría" 
              : "Crear, editar o eliminar categorías para organizar tus productos"
            }
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {!mostrarFormCategoria ? (
            <div className="space-y-4">
              {!categoriaSeleccionada && (
                <div className="flex justify-between items-center">
                  <Label>Lista de Categorías</Label>
                  <Button 
                    type="button" 
                    size="sm" 
                    onClick={iniciarCrearCategoria}
                    className="bg-blue-600 "
                  >
                    <Plus className="w-4 h-4 mr-1" />
                    Nueva Categoría
                  </Button>
                </div>
              )}
              
              {cargandoCategorias ? (
                <div className="text-center py-4 text-gray-500">Cargando categorías...</div>
              ) : categorias.length === 0 ? (
                <div className="text-center py-4 text-gray-500 border rounded-lg">
                  No hay categorías creadas
                </div>
              ) : (
                <div className="grid gap-2 max-h-60 overflow-y-auto border rounded-lg p-3">
                  {categorias.map((categoria) => (
                    <div key={categoria.id_categoria} className="flex items-center justify-between p-2 hover:bg-muted/50  rounded">
                      <div className="flex-1">
                        <span className="font-medium">{categoria.nombre}</span>
                        {categoria.descripcion && (
                          <p className="text-sm text-gray-500 mt-1">{categoria.descripcion}</p>
                        )}
                      </div>
                      <div className="flex gap-1">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => iniciarEditarCategoria(categoria)}
                        >
                          <Edit className="w-3 h-3" />
                        </Button>
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          onClick={() => abrirModalEliminar(categoria.id_categoria, categoria.nombre)}
                        >
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3 border rounded-lg p-4 ">
              <div className="flex justify-between items-center">
                <Label>{editandoCategoria ? "Editar Categoría" : "Nueva Categoría"}</Label>
                <Button type="button" variant="outline" size="sm" onClick={cancelarFormCategoria}>
                  <X className="w-4 h-4" />
                </Button>
              </div>
              
              <div className="space-y-3">
                <div>
                  <Label htmlFor="nombreCategoria">Nombre *</Label>
                  <Input
                    id="nombreCategoria"
                    value={categoria.nombre}
                    onChange={(e) => setCategoria(prev => ({ ...prev, nombre: e.target.value }))}
                    placeholder="Nombre de la categoría"
                    required
                  />
                </div>
                
                <div>
                  <Label htmlFor="descripcionCategoria">Descripción</Label>
                  <Textarea
                    id="descripcionCategoria"
                    value={categoria.descripcion}
                    onChange={(e) => setCategoria(prev => ({ ...prev, descripcion: e.target.value }))}
                    placeholder="Descripción opcional de la categoría"
                    rows={3}
                  />
                </div>
                
                <div className="flex gap-2 justify-end pt-2">
                  <Button type="button" variant="outline" onClick={cancelarFormCategoria}>
                    Cancelar
                  </Button>
                  <Button 
                    type="submit"
                    disabled={loading}
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    {loading ? (
                      "Guardando..."
                    ) : editandoCategoria ? (
                      <>
                        <Save className="w-4 h-4 mr-1" />
                        Actualizar
                      </>
                    ) : (
                      <>
                        <Plus className="w-4 h-4 mr-1" />
                        Crear Categoría
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </form>
          )}
        </CardContent>
      </Card>

      {/* Botones de acción cuando no hay formulario visible */}
      {!mostrarFormCategoria && !categoriaSeleccionada && (
        <div className="flex gap-3 pt-4 border-t">
          <Button type="button" variant="outline" className="flex-1" onClick={onClose}>
            Cerrar
          </Button>
        </div>
      )}

      {/* Modal de confirmación para eliminar categoría */}
      <Dialog open={modalEliminarAbierto} onOpenChange={setModalEliminarAbierto}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-destructive">
              <AlertTriangle className="h-5 w-5" />
              Confirmar eliminación
            </DialogTitle>
            <DialogDescription className="pt-4">
              <div className="space-y-3">
                <p className="text-base font-medium">
                  ¿Estás seguro de que deseas eliminar la categoría?
                </p>
                <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                  <p className="text-red-800 font-semibold text-center">
                    "{categoriaAEliminar?.nombre}"
                  </p>
                </div>
                <p className="text-sm text-gray-600">
                  Esta acción no se puede deshacer. Los productos asociados a esta categoría podrían verse afectados.
                </p>
              </div>
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex gap-2 sm:gap-0 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={cerrarModalEliminar}
              className="flex-1"
            >
              Cancelar
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={handleConfirmarEliminar}
              className="flex-1"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Eliminar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
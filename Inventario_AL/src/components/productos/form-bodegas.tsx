import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { Plus, Save, Edit, Trash2, Warehouse, X, AlertTriangle } from "lucide-react"
import {
    obtenerBodegas,
    crearBodega,
    actualizarBodega,
    eliminarBodega,
    type Bodega
} from "../../services/bodegas"
import ToastService from "@/services/toast";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"

interface FormBodegasProps {
    onClose: () => void
    onBodegaCreada?: (bodega: Bodega) => void
}

export default function FormBodegas({
    onClose,
    onBodegaCreada
}: FormBodegasProps) {
    const [bodegas, setBodegas] = useState<Bodega[]>([])
    const [loading, setLoading] = useState(false)
    const [cargandoBodegas, setCargandoBodegas] = useState(false)

    // Form states
    const [mostrarForm, setMostrarForm] = useState(false)
    const [editandoBodega, setEditandoBodega] = useState<Bodega | null>(null)
    const [formData, setFormData] = useState({
        nombre: "",
        tipo: "bodega" as "bodega" | "exhibicion" | "transito",
        descripcion: "",
        capacidad_maxima: ""
    })

    // Delete modal
    const [modalEliminarAbierto, setModalEliminarAbierto] = useState(false)
    const [bodegaAEliminar, setBodegaAEliminar] = useState<{ id: number, nombre: string } | null>(null)

    useEffect(() => {
        cargarBodegas()
    }, [])

    const cargarBodegas = async () => {
        try {
            setCargandoBodegas(true)
            const resp = await obtenerBodegas()
            if (resp.success && resp.data) {
                setBodegas(resp.data)
            }
        } catch (error) {
            console.error("Error cargando bodegas:", error)
            ToastService.error("Error al cargar bodegas")
        } finally {
            setCargandoBodegas(false)
        }
    }

    // Initializers
    const iniciarCrear = () => {
        setFormData({
            nombre: "",
            tipo: "bodega",
            descripcion: "",
            capacidad_maxima: ""
        })
        setEditandoBodega(null)
        setMostrarForm(true)
    }

    const iniciarEditar = (bodega: Bodega) => {
        setFormData({
            nombre: bodega.nombre,
            tipo: bodega.tipo,
            descripcion: bodega.descripcion || "",
            capacidad_maxima: bodega.capacidad_maxima?.toString() || ""
        })
        setEditandoBodega(bodega)
        setMostrarForm(true)
    }

    const cancelarForm = () => {
        setMostrarForm(false)
        setEditandoBodega(null)
        setFormData({
            nombre: "",
            tipo: "bodega",
            descripcion: "",
            capacidad_maxima: ""
        })
    }

    // Handlers
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!formData.nombre.trim()) {
            ToastService.warning("El nombre es obligatorio")
            return
        }

        try {
            setLoading(true)
            const dataToSend = {
                ...formData,
                capacidad_maxima: formData.capacidad_maxima ? parseInt(formData.capacidad_maxima) : undefined
            }

            let resp;
            if (editandoBodega) {
                resp = await actualizarBodega(editandoBodega.id_bodega, dataToSend)
            } else {
                resp = await crearBodega(dataToSend)
            }

            if (resp.success && resp.data) {
                ToastService.success(editandoBodega ? "Bodega actualizada" : "Bodega creada")
                cancelarForm()
                await cargarBodegas()
                if (onBodegaCreada) onBodegaCreada(resp.data)
            } else {
                ToastService.error(resp.message || "Error al guardar bodega")
            }
        } catch (error) {
            console.error(error)
            ToastService.error("Error al procesar la solicitud")
        } finally {
            setLoading(false)
        }
    }

    const abrirModalEliminar = (id: number, nombre: string) => {
        setBodegaAEliminar({ id, nombre })
        setModalEliminarAbierto(true)
    }

    const handleConfirmarEliminar = async () => {
        if (!bodegaAEliminar) return
        try {
            const resp = await eliminarBodega(bodegaAEliminar.id)
            if (resp.success) {
                ToastService.success("Bodega eliminada")
                await cargarBodegas()
                if (onBodegaCreada && bodegas.length > 0) onBodegaCreada(bodegas[0]) // just to trigger reload if needed
            } else {
                ToastService.error(resp.message || "Error al eliminar")
            }
        } catch (error) {
            console.error(error)
            ToastService.error("Error al eliminar bodega")
        } finally {
            setModalEliminarAbierto(false)
            setBodegaAEliminar(null)
        }
    }

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Warehouse className="h-5 w-5" />
                        {editandoBodega ? "Editar Bodega" : "Gestión de Bodegas"}
                    </CardTitle>
                    <CardDescription>
                        Administra los puntos de almacenamiento y exhibición
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {!mostrarForm ? (
                        <div className="space-y-4">
                            <div className="flex justify-between items-center">
                                <Label>Lista de Bodegas</Label>
                                <Button onClick={iniciarCrear} size="sm" className="bg-blue-600">
                                    <Plus className="w-4 h-4 mr-1" />
                                    Nueva Bodega
                                </Button>
                            </div>

                            {cargandoBodegas ? (
                                <div className="text-center py-4 text-muted-foreground">Cargando...</div>
                            ) : bodegas.length === 0 ? (
                                <div className="text-center py-4 border rounded-lg text-muted-foreground">
                                    No hay bodegas registradas
                                </div>
                            ) : (
                                <div className="grid gap-2 max-h-60 overflow-y-auto border rounded-lg p-3">
                                    {bodegas.map((bodega) => (
                                        <div key={bodega.id_bodega} className="flex items-center justify-between p-2 hover:bg-muted/50 rounded">
                                            <div>
                                                <div className="font-medium flex items-center gap-2">
                                                    {bodega.nombre}
                                                    <span className={`text-[10px] px-1.5 py-0.5 rounded-full border ${bodega.tipo === 'exhibicion'
                                                            ? 'bg-green-50 text-green-700 border-green-200'
                                                            : 'bg-blue-50 text-blue-700 border-blue-200'
                                                        }`}>
                                                        {bodega.tipo.toUpperCase()}
                                                    </span>
                                                </div>
                                                {bodega.descripcion && (
                                                    <p className="text-sm text-muted-foreground">{bodega.descripcion}</p>
                                                )}
                                            </div>
                                            <div className="flex gap-1">
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => iniciarEditar(bodega)}
                                                >
                                                    <Edit className="w-3 h-3" />
                                                </Button>
                                                <Button
                                                    variant="destructive"
                                                    size="sm"
                                                    onClick={() => abrirModalEliminar(bodega.id_bodega, bodega.nombre)}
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
                        <form onSubmit={handleSubmit} className="space-y-4 border rounded-lg p-4">
                            <div className="flex justify-between items-center mb-2">
                                <Label className="font-semibold">{editandoBodega ? "Editar Bodega" : "Nueva Bodega"}</Label>
                                <Button type="button" variant="ghost" size="sm" onClick={cancelarForm}>
                                    <X className="w-4 h-4" />
                                </Button>
                            </div>

                            <div className="grid gap-4">
                                <div className="grid gap-2">
                                    <Label htmlFor="nombre">Nombre *</Label>
                                    <Input
                                        id="nombre"
                                        value={formData.nombre}
                                        onChange={(e) => setFormData(prev => ({ ...prev, nombre: e.target.value }))}
                                        placeholder="Ej: Bodega Central"
                                        required
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="grid gap-2">
                                        <Label htmlFor="tipo">Tipo</Label>
                                        <Select
                                            value={formData.tipo}
                                            onValueChange={(val: any) => setFormData(prev => ({ ...prev, tipo: val }))}
                                        >
                                            <SelectTrigger>
                                                <SelectValue placeholder="Seleccione tipo" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="bodega">Bodega</SelectItem>
                                                <SelectItem value="exhibicion">Exhibición</SelectItem>
                                                {/* <SelectItem value="transito">Tránsito</SelectItem> */}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="capacidad">Capacidad Máxima</Label>
                                        <Input
                                            id="capacidad"
                                            type="number"
                                            value={formData.capacidad_maxima}
                                            onChange={(e) => setFormData(prev => ({ ...prev, capacidad_maxima: e.target.value }))}
                                            placeholder="Opcional"
                                        />
                                    </div>
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="descripcion">Descripción</Label>
                                    <Textarea
                                        id="descripcion"
                                        value={formData.descripcion}
                                        onChange={(e) => setFormData(prev => ({ ...prev, descripcion: e.target.value }))}
                                        placeholder="Descripción opcional"
                                        rows={2}
                                    />
                                </div>
                            </div>

                            <div className="flex gap-2 justify-end pt-2">
                                <Button type="button" variant="outline" onClick={cancelarForm}>
                                    Cancelar
                                </Button>
                                <Button type="submit" className="bg-blue-600" disabled={loading}>
                                    {loading ? "Guardando..." : (editandoBodega ? "Actualizar" : "Crear Bodega")}
                                </Button>
                            </div>
                        </form>
                    )}
                </CardContent>
            </Card>

            {!mostrarForm && (
                <div className="flex justify-end pt-2">
                    <Button variant="outline" onClick={onClose}>Cerrar</Button>
                </div>
            )}

            {/* Modal Eliminar */}
            <Dialog open={modalEliminarAbierto} onOpenChange={setModalEliminarAbierto}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2 text-destructive">
                            <AlertTriangle className="h-5 w-5" />
                            Confirmar Eliminación
                        </DialogTitle>
                        <DialogDescription className="pt-4 space-y-3">
                            <p>¿Estás seguro de que deseas eliminar la bodega <strong>{bodegaAEliminar?.nombre}</strong>?</p>
                            <p className="text-sm text-muted-foreground">
                                Asegúrate de que no tenga productos asociados antes de eliminarla, o los datos podrían ser inconsistentes.
                            </p>
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="gap-2 sm:gap-0">
                        <Button variant="outline" onClick={() => setModalEliminarAbierto(false)}>Cancelar</Button>
                        <Button variant="destructive" onClick={handleConfirmarEliminar}>Eliminar</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    )
}

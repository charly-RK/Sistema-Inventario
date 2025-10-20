import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Plus, Save, X } from "lucide-react";
import { crearProveedor } from "@/services/proveedor";

interface FormProveedorProps {
  onClose: () => void;
  onProveedorCreado?: (proveedor: any) => void;
  proveedorSeleccionado?: any | null;
}

export default function FormProveedor({ onClose, onProveedorCreado, proveedorSeleccionado }: FormProveedorProps) {
  const [proveedor, setProveedor] = useState({
    nombre: "",
    ruc: "",
    direccion: "",
    telefono: "",
    correo: "",
    tipo_proveedor: "nacional",
    estado: true,
  });
  const [loading, setLoading] = useState(false);
  const [mensaje, setMensaje] = useState("");

  useEffect(() => {
    if (proveedorSeleccionado) {
      setProveedor({
        nombre: proveedorSeleccionado.nombre || "",
        ruc: proveedorSeleccionado.ruc || "",
        direccion: proveedorSeleccionado.direccion || "",
        telefono: proveedorSeleccionado.telefono || "",
        correo: proveedorSeleccionado.correo || "",
        tipo_proveedor: proveedorSeleccionado.tipo_proveedor || "nacional",
        estado: proveedorSeleccionado.estado === "activo" || proveedorSeleccionado.estado === true,
      });
    }
  }, [proveedorSeleccionado]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMensaje("");

    if (!proveedor.nombre || !proveedor.ruc) {
      setMensaje("Nombre y RUC son obligatorios.");
      setLoading(false);
      return;
    }

    try {
      const payload = {
        nombre: proveedor.nombre.trim(),
        ruc: proveedor.ruc.trim(),
        direccion: proveedor.direccion.trim(),
        telefono: proveedor.telefono.trim(),
        correo: proveedor.correo.trim(),
        tipo_proveedor: proveedor.tipo_proveedor,
        estado: proveedor.estado,
      };

      const created = await crearProveedor(payload);
      setMensaje(proveedorSeleccionado ? "Proveedor actualizado correctamente." : "Proveedor creado exitosamente.");
      onProveedorCreado?.({
        ...created,
        estado: created.estado ?? true,
        nombre: created.nombre || "",
        ruc: created.ruc || "",
        telefono: created.telefono || "",
        correo: created.correo || "",
        direccion: created.direccion || "",
        tipo_proveedor: created.tipo_proveedor || "nacional",
      });
      setTimeout(() => onClose(), 1200);
    } catch (error) {
      console.error("Error creando proveedor:", error);
      setMensaje("Error al enviar los datos al servidor.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
      onClick={onClose} // Cierra al hacer clic fuera
    >
      <div className="bg-background rounded-lg w-full max-w-xl p-6 relative" onClick={(e) => e.stopPropagation()}>
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1 rounded-full hover:bg-gray-200"
        >
          <X className="w-5 h-5" />
        </button>

        <form onSubmit={handleSubmit} className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Plus className="h-5 w-5" />
                {proveedorSeleccionado ? "Editar Proveedor" : "Nuevo Proveedor"}
              </CardTitle>
              <CardDescription>
                {proveedorSeleccionado
                  ? "Modifica los datos del proveedor"
                  : "Completa los datos para crear un nuevo proveedor"}
              </CardDescription>
            </CardHeader>

            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="nombre">Nombre *</Label>
                <Input
                  id="nombre"
                  value={proveedor.nombre}
                  onChange={(e) => setProveedor({ ...proveedor, nombre: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="ruc">RUC *</Label>
                <Input
                  id="ruc"
                  value={proveedor.ruc}
                  onChange={(e) => setProveedor({ ...proveedor, ruc: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="telefono">Teléfono</Label>
                <Input
                  id="telefono"
                  value={proveedor.telefono}
                  onChange={(e) => setProveedor({ ...proveedor, telefono: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="correo">Correo</Label>
                <Input
                  id="correo"
                  value={proveedor.correo}
                  onChange={(e) => setProveedor({ ...proveedor, correo: e.target.value })}
                />
              </div>
              <div className="md:col-span-2">
                <Label htmlFor="direccion">Dirección</Label>
                <Input
                  id="direccion"
                  value={proveedor.direccion}
                  onChange={(e) => setProveedor({ ...proveedor, direccion: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="tipo_proveedor">Tipo de Proveedor</Label>
                <Select
                  value={proveedor.tipo_proveedor}
                  onValueChange={(v) => setProveedor({ ...proveedor, tipo_proveedor: v })}
                >
                  <SelectTrigger id="tipo_proveedor">
                    <SelectValue placeholder="Seleccionar tipo" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="nacional">Nacional</SelectItem>
                    <SelectItem value="importador">Importador</SelectItem>
                    <SelectItem value="internacional">Internacional</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="estado">Estado</Label>
                <Select
                  value={proveedor.estado ? "activo" : "inactivo"}
                  onValueChange={(v) => setProveedor({ ...proveedor, estado: v === "activo" })}
                >
                  <SelectTrigger id="estado">
                    <SelectValue placeholder="Seleccionar estado" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="activo">Activo</SelectItem>
                    <SelectItem value="inactivo">Inactivo</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>

            {mensaje && <p className="text-center text-sm font-medium mt-2">{mensaje}</p>}

            <div className="flex gap-3 pt-4 border-t">
              <Button type="button" variant="outline" className="flex-1" onClick={onClose}>
                Cancelar
              </Button>
              <Button type="submit" className="flex-1 bg-gradient-primary" disabled={loading}>
                {loading
                  ? "Guardando..."
                  : proveedorSeleccionado ? (
                      <>
                        <Save className="w-4 h-4 mr-2" /> Guardar Cambios
                      </>
                    ) : (
                      <>
                        <Plus className="w-4 h-4 mr-2" /> Crear Proveedor
                      </>
                    )}
              </Button>
            </div>
          </Card>
        </form>
      </div>
    </div>
  );
}

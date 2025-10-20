import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Plus, Edit, Trash2, Save, X, Search } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { getProveedores, eliminarProveedor, actualizarProveedor } from "@/services/proveedor";
import FormProveedor from "@/components/proveedores/form-proveedores";

interface Proveedor {
  id_proveedor: number;
  nombre: string;
  ruc: string;
  telefono: string;
  correo: string;
  direccion: string;
  estado: string;
  tipo_proveedor: string;
  fecha_registro: string;
}

export default function Proveedores() {
  const [listaProveedores, setListaProveedores] = useState<Proveedor[]>([]);
  const [editId, setEditId] = useState<number | null>(null);
  const [editData, setEditData] = useState<Partial<Proveedor>>({});
  const [modalOpen, setModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const obtenerProveedores = async () => {
    try {
      const data = await getProveedores();
      const arr = Array.isArray(data) ? data : data.proveedores ?? [];
      setListaProveedores(arr);
    } catch (error) {
      console.error("Error obteniendo proveedores:", error);
    }
  };

  useEffect(() => {
    obtenerProveedores();
  }, []);

  const handleEdit = (p: Proveedor) => {
    setEditId(p.id_proveedor);
    setEditData({ ...p });
  };

  const handleCancel = () => {
    setEditId(null);
    setEditData({});
  };

  const handleSave = async (id: number) => {
    try {
      const payload = {
        nombre: editData.nombre || "",
        ruc: editData.ruc || "",
        telefono: editData.telefono || "",
        correo: editData.correo || "",
        direccion: editData.direccion || "",
        estado: editData.estado || "activo",
        tipo_proveedor: editData.tipo_proveedor || "nacional",
      };
      const res = await actualizarProveedor(id, payload);
      const updated = res.proveedor || res;
      setListaProveedores(prev =>
        prev.map(p => (p.id_proveedor === id ? updated : p))
      );
      handleCancel();
    } catch (error) {
      console.error("Error al guardar proveedor:", error);
    }
  };

  const handleDelete = async (id: number) => {
    if (!id) return console.error("ID inválido:", id);
    const confirmar = window.confirm("¿Seguro que deseas eliminar este proveedor?");
    if (!confirmar) return;
    try {
      await eliminarProveedor(id);
      setListaProveedores(prev => prev.filter(p => p.id_proveedor !== id));
      alert("Proveedor eliminado correctamente");
    } catch (error) {
      console.error("Error eliminando proveedor:", error);
      alert("No se pudo eliminar el proveedor");
    }
  };

  const getEstadoBadge = (estado: boolean | string | null | undefined) => {
    const e = typeof estado === "boolean" ? (estado ? "activo" : "inactivo") : String(estado || "").toLowerCase();
    if (e === "activo") return <Badge className="bg-green-500 text-white px-2 py-1 rounded">Activo</Badge>;
    if (e === "inactivo") return <Badge className="bg-red-500 text-white px-2 py-1 rounded">Inactivo</Badge>;
    return <Badge className="px-2 py-1 rounded">{estado || "N/A"}</Badge>;
  };

  const getTipoBadge = (tipo: string | null | undefined) => {
    const t = String(tipo || "").toLowerCase();
    if (t === "nacional") return <Badge className="bg-purple-100 text-purple-800 px-2 py-1 rounded">Nacional</Badge>;
    if (t === "importador") return <Badge className="bg-blue-100 text-blue-800 px-2 py-1 rounded">Importador</Badge>;
    if (t === "internacional") return <Badge className="bg-orange-100 text-orange-800 px-2 py-1 rounded">Internacional</Badge>;
    return <Badge className="px-2 py-1 rounded">{tipo || "N/A"}</Badge>;
  };

  const filteredProveedores = listaProveedores.filter(p =>
    p.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.ruc.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.telefono.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-6">
      <div className="flex justify-between mb-4">
        <h2 className="text-xl font-semibold">Proveedores</h2>
        <Button onClick={() => setModalOpen(true)} className="bg-green-500 hover:bg-green-600">
          <Plus className="w-4 h-4 mr-1" /> Agregar
        </Button>
      </div>

      <Card className="shadow-card mb-4">
        <CardHeader>
          <CardTitle>Búsqueda</CardTitle>
          <CardDescription>Busca proveedores por nombre, RUC o teléfono</CardDescription>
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

      <Card>
        <CardHeader>
          <CardTitle>Listado de Proveedores</CardTitle>
          <CardDescription>Administración y edición inline de proveedores</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nombre</TableHead>
                <TableHead>RUC</TableHead>
                <TableHead>Teléfono</TableHead>
                <TableHead>Correo</TableHead>
                <TableHead>Dirección</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredProveedores.map(p => (
                <TableRow key={p.id_proveedor}>
                  <TableCell>
                    {editId === p.id_proveedor ? (
                      <Input
                        id={`nombre-${p.id_proveedor}`}
                        value={editData.nombre || ""}
                        onChange={e => setEditData(prev => ({ ...prev, nombre: e.target.value }))}
                      />
                    ) : p.nombre}
                  </TableCell>
                  <TableCell>
                    {editId === p.id_proveedor ? (
                      <Input
                        id={`ruc-${p.id_proveedor}`}
                        value={editData.ruc || ""}
                        onChange={e => setEditData(prev => ({ ...prev, ruc: e.target.value }))}
                      />
                    ) : p.ruc}
                  </TableCell>
                  <TableCell>
                    {editId === p.id_proveedor ? (
                      <Input
                        id={`telefono-${p.id_proveedor}`}
                        value={editData.telefono || ""}
                        onChange={e => setEditData(prev => ({ ...prev, telefono: e.target.value }))}
                      />
                    ) : p.telefono}
                  </TableCell>
                  <TableCell>
                    {editId === p.id_proveedor ? (
                      <Input
                        id={`correo-${p.id_proveedor}`}
                        value={editData.correo || ""}
                        onChange={e => setEditData(prev => ({ ...prev, correo: e.target.value }))}
                      />
                    ) : p.correo}
                  </TableCell>
                  <TableCell>
                    {editId === p.id_proveedor ? (
                      <Input
                        id={`direccion-${p.id_proveedor}`}
                        value={editData.direccion || ""}
                        onChange={e => setEditData(prev => ({ ...prev, direccion: e.target.value }))}
                      />
                    ) : p.direccion}
                  </TableCell>
                  <TableCell>
                    {editId === p.id_proveedor ? (
                      <Select
                        value={editData.tipo_proveedor || "nacional"}
                        onValueChange={v => setEditData(prev => ({ ...prev, tipo_proveedor: v }))}
                      >
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="nacional">Nacional</SelectItem>
                          <SelectItem value="importador">Importador</SelectItem>
                          <SelectItem value="internacional">Internacional</SelectItem>
                        </SelectContent>
                      </Select>
                    ) : getTipoBadge(p.tipo_proveedor)}
                  </TableCell>
                  <TableCell>
                    {editId === p.id_proveedor ? (
                      <Select
                        value={editData.estado || "activo"}
                        onValueChange={v => setEditData(prev => ({ ...prev, estado: v }))}
                      >
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="activo">Activo</SelectItem>
                          <SelectItem value="inactivo">Inactivo</SelectItem>
                        </SelectContent>
                      </Select>
                    ) : getEstadoBadge(p.estado)}
                  </TableCell>
                  <TableCell className="text-right">
                    {editId === p.id_proveedor ? (
                      <div className="flex gap-1 justify-end">
                        <Button variant="ghost" size="icon" onClick={() => handleSave(p.id_proveedor)}><Save className="w-4 h-4" /></Button>
                        <Button variant="ghost" size="icon" onClick={handleCancel}><X className="w-4 h-4" /></Button>
                      </div>
                    ) : (
                      <div className="flex gap-1 justify-end">
                        <Button variant="ghost" size="icon" onClick={() => handleEdit(p)}><Edit className="w-4 h-4" /></Button>
                        <Button variant="ghost" size="icon" onClick={() => handleDelete(p.id_proveedor)}><Trash2 className="w-4 h-4" /></Button>
                      </div>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-2xl">
            <FormProveedor
              onClose={() => setModalOpen(false)}
              onProveedorCreado={async () => {
                await obtenerProveedores();
                setModalOpen(false);
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}

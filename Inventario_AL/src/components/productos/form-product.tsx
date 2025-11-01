import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Package, Upload, X, Plus, Save } from "lucide-react"
import { crearProducto, actualizarProducto } from "../../services/productos"

interface Categoria {
  id_categoria: number
  nombre: string
}

interface FormProductosProps {
  categorias: Categoria[]
  onClose: () => void
  onProductoCreado?: (producto: any) => void
  productoSeleccionado?: any | null
}

export default function FormProductos({
  categorias,
  onClose,
  onProductoCreado,
  productoSeleccionado,
}: FormProductosProps) {
  const [producto, setProducto] = useState({
    nombre: "",
    marca: "",
    modelo: "",
    categoria: "",
    precio: "",
    descripcion: "",
    estado: "en bodega",
    cantidad: "",
  })

  // Manejo de múltiples imágenes
  const [imageFiles, setImageFiles] = useState<File[]>([]) 
  const [imagePreviews, setImagePreviews] = useState<string[]>([]) 
  const [loading, setLoading] = useState(false)
  const [mensaje, setMensaje] = useState("")

  // Cargar datos si es edición
  useEffect(() => {
    if (productoSeleccionado) {
      setProducto({
        nombre: productoSeleccionado.nombre || "",
        marca: productoSeleccionado.marca || "",
        modelo: productoSeleccionado.modelo || "",
        categoria: String(productoSeleccionado.id_categoria || productoSeleccionado.categoria_id || ""),
        precio: String(productoSeleccionado.precio || ""),
        descripcion: productoSeleccionado.descripcion || "",
        estado: productoSeleccionado.estado || "en bodega",
        cantidad: String(productoSeleccionado.cantidad_disponible || 0),
      })

      // cargar imágenes existentes
      if (productoSeleccionado.imagenes?.length > 0) {
        const urls = productoSeleccionado.imagenes.map((img: any) =>
          typeof img === "string" ? img : img.url.startsWith("http") ? img.url : `http://localhost:5000${img.url}`
        )
        setImagePreviews(urls)
      } else {
        setImagePreviews([])
      }
    } else {
      setProducto({
        nombre: "",
        marca: "",
        modelo: "",
        categoria: "",
        precio: "",
        descripcion: "",
        estado: "en bodega",
        cantidad: "",
      })
      setImagePreviews([])
      setImageFiles([])
    }
  }, [productoSeleccionado])

  // Manejo de subida de nuevas imágenes
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onloadend = () => setImagePreviews((prev) => [...prev, reader.result as string])
    reader.readAsDataURL(file)

    setImageFiles((prev) => [...prev, file])
  }

  // Eliminar imagen (existente o nueva)
  const removeImage = (index: number) => {
    setImagePreviews((prev) => prev.filter((_, i) => i !== index))
    setImageFiles((prev) => prev.filter((_, i) => i !== index))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setMensaje("")

    try {
      const cantidadNum = Number(producto.cantidad) || 0
      const precioNum = Number(producto.precio) || 0
      const idCategoriaNum = Number(producto.categoria)

      if (!producto.nombre || !producto.marca || !producto.modelo || !idCategoriaNum) {
        setMensaje("Por favor, completa todos los campos obligatorios.")
        setLoading(false)
        return
      }

      const formData = new FormData()
      formData.append("nombre", producto.nombre.trim())
      formData.append("marca", producto.marca.trim())
      formData.append("modelo", producto.modelo.trim())
      formData.append("descripcion", producto.descripcion.trim())
      formData.append("precio", String(precioNum))
      formData.append("estado", producto.estado)
      formData.append("cantidad_disponible", String(cantidadNum))
      formData.append("id_categoria", String(idCategoriaNum))

      // Agregar todas las nuevas imágenes
      imageFiles.forEach((file) => formData.append("imagenes", file))

      let response
      if (productoSeleccionado) {
        response = await actualizarProducto(productoSeleccionado.id_producto, formData)
        setMensaje("Producto actualizado correctamente.")
      } else {
        response = await crearProducto(formData)
        setMensaje("Producto agregado exitosamente.")
      }

      if (response?.producto) {
        onProductoCreado?.(response.producto)
        setTimeout(() => onClose(), 1200)
      }
    } catch (error) {
      console.error("Error al guardar producto:", error)
      setMensaje("Error al enviar los datos al servidor.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Información del producto */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Package className="h-5 w-5" />
            {productoSeleccionado ? "Editar Producto" : "Nuevo Producto"}
          </CardTitle>
          <CardDescription>
            {productoSeleccionado ? "Modifica los datos del producto" : "Completa los datos del nuevo producto"}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="nombre">Nombre *</Label>
              <Input id="nombre" value={producto.nombre} onChange={(e) => setProducto({ ...producto, nombre: e.target.value })} required />
            </div>
            <div>
              <Label htmlFor="marca">Marca *</Label>
              <Input id="marca" value={producto.marca} onChange={(e) => setProducto({ ...producto, marca: e.target.value })} required />
            </div>
            <div>
              <Label htmlFor="modelo">Modelo *</Label>
              <Input id="modelo" value={producto.modelo} onChange={(e) => setProducto({ ...producto, modelo: e.target.value })} required />
            </div>
            <div>
              <Label htmlFor="categoria">Categoría *</Label>
              <Select value={producto.categoria} onValueChange={(v) => setProducto({ ...producto, categoria: v })}>
                <SelectTrigger id="categoria">
                  <SelectValue placeholder="Seleccionar" />
                </SelectTrigger>
                <SelectContent>
                  {categorias.map((c) => (
                    <SelectItem key={c.id_categoria} value={String(c.id_categoria)}>
                      {c.nombre}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <Label htmlFor="descripcion">Descripción *</Label>
          <Textarea id="descripcion" value={producto.descripcion} onChange={(e) => setProducto({ ...producto, descripcion: e.target.value })} required />
        </CardContent>
      </Card>

      {/* Inventario */}
      <Card>
        <CardHeader>
          <CardTitle>Inventario</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <Label htmlFor="precio">Precio *</Label>
            <Input id="precio" type="number" step="0.01" value={producto.precio} onChange={(e) => setProducto({ ...producto, precio: e.target.value })} required />
          </div>
          <div>
            <Label htmlFor="cantidad">Cantidad *</Label>
            <Input id="cantidad" type="number" value={producto.cantidad} onChange={(e) => setProducto({ ...producto, cantidad: e.target.value })} required />
          </div>
          <div>
            <Label htmlFor="estado">Ubicación *</Label>
            <Select value={producto.estado} onValueChange={(v) => setProducto({ ...producto, estado: v })}>
              <SelectTrigger id="estado">
                <SelectValue placeholder="Seleccionar estado" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="en bodega">En bodega</SelectItem>
                <SelectItem value="en exhibición">En exhibición</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Imágenes */}
      <Card>
        <CardHeader>
          <CardTitle>Imágenes</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="mb-2">
            <input type="file" id="imagen-upload" accept="image/*" onChange={handleImageChange} className="hidden" />
            <label htmlFor="imagen-upload" className="cursor-pointer flex items-center gap-2 text-sm text-muted-foreground">
              <Upload className="h-5 w-5" /> Subir imagen
            </label>
          </div>

          <div className="flex flex-wrap gap-2">
            {imagePreviews.map((src, idx) => (
              <div key={idx} className="relative">
                <img src={src} className="w-24 h-24 object-cover rounded-lg border" alt={`Imagen ${idx + 1}`} />
                <Button
                  type="button"
                  variant="destructive"
                  size="icon"
                  className="absolute -top-2 -right-2 h-6 w-6 rounded-full"
                  onClick={() => removeImage(idx)}
                >
                  <X className="h-3 w-3" />
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {mensaje && <p className="text-center text-sm font-medium text-red-600 ">{mensaje}</p>}
      

      <div className="flex gap-3 pt-4 border-t">
        <Button type="button" variant="outline" className="flex-1" onClick={onClose}>
          Cancelar
        </Button>
        <Button type="submit" className="flex-1 bg-gradient-primary" disabled={loading}>
          {loading ? "Guardando..." : productoSeleccionado ? (
            <>
              <Save className="w-4 h-4 mr-2" /> Guardar Cambios
            </>
          ) : (
            <>
              <Plus className="w-4 h-4 mr-2" /> Agregar Producto
            </>
          )}
        </Button>
      </div>
    </form>
  )
}

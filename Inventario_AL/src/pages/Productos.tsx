import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Plus, Package, Eye, Edit, Trash2, Search } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Input } from "@/components/ui/input"

import FormProductos from "../components/productos/form-product"
import { obtenerProductos, eliminarProducto } from "@/services/productos"
import { obtenerCategorias } from "@/services/categorias"
import VerProducto from "../components/productos/ver-producto"
import { getUsuarioActual } from "@/services/auth";

interface Categoria {
  id_categoria: number
  nombre: string
}

interface Usuario {
  id: number;
  nombre: string;
  email?: string;
}

export default function Productos() {
  const [usuarioActual, setUsuarioActual] = useState<Usuario | null>(null);
  const [errorUsuario, setErrorUsuario] = useState(false);

  const [searchTerm, setSearchTerm] = useState("")
  const [selectedCategory, setSelectedCategory] = useState<string>("todos")
  const [selectedUbicacion, setSelectedUbicacion] = useState<string>("todos")
  const [open, setOpen] = useState(false)
  const [openVer, setOpenVer] = useState(false)
  const [listaProductos, setListaProductos] = useState<any[]>([])
  const [categorias, setCategorias] = useState<Categoria[]>([])

  const [productoSeleccionado, setProductoSeleccionado] = useState<any>(null) 
  const [productoEditar, setProductoEditar] = useState<any>(null) 

  useEffect(() => {
    try {
      const usuario = getUsuarioActual();
      if (!usuario) {
        setErrorUsuario(true);
        return;
      }
      setUsuarioActual(usuario);
      setErrorUsuario(false);
    } catch {
      setErrorUsuario(true);
    }
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const productosResp = await obtenerProductos()
        const productosArray = Array.isArray(productosResp)
          ? productosResp
          : (productosResp?.productos && Array.isArray(productosResp.productos))
            ? productosResp.productos
            : []

        const productosNormalizados = productosArray.map((p: any) => {
          let categoriaNombre = "Sin categoría"
          if (Array.isArray(p.categorias) && p.categorias.length > 0) {
            const first = p.categorias[0]
            categoriaNombre = first?.nombre ?? first?.categoria ?? String(first)
          } else if (p.categoria_nombre) {
            categoriaNombre = p.categoria_nombre
          } else if (p.categoria) {
            categoriaNombre = p.categoria
          }

          return {
            id_producto: p.id_producto ?? p.id ?? p.idProducto ?? null,
            nombre: p.nombre ?? "",
            marca: p.marca ?? "",
            modelo: p.modelo ?? "",
            precio: typeof p.precio === "number" ? p.precio : Number(p.precio) || 0,
            descripcion: p.descripcion ?? "",
            ubicacion: p.ubicacion?.toLowerCase() ?? "bodega",
            cantidad_disponible: typeof p.cantidad_disponible === "number"
              ? p.cantidad_disponible
              : (typeof p.cantidad === "number" ? p.cantidad : Number(p.cantidad) || 0),
            categorias: p.categorias ?? [],
            categoria_nombre: categoriaNombre,
            imagenes: p.imagenes ?? []
          }
        })

        setListaProductos(productosNormalizados)

        const categoriasResp = await obtenerCategorias()
        const categoriasArray = Array.isArray(categoriasResp)
          ? categoriasResp
          : (categoriasResp?.categorias && Array.isArray(categoriasResp.categorias))
            ? categoriasResp.categorias
            : []

        const categoriasNormalizadas: Categoria[] = categoriasArray.map((c: any) => ({
          id_categoria: c.id_categoria ?? c.id ?? 0,
          nombre: c.nombre ?? c.categoria ?? "Sin nombre"
        }))
        setCategorias(categoriasNormalizadas)

      } catch (error) {
        console.error("Error cargando productos o categorías:", error)
        setListaProductos([])
        setCategorias([])
      }
    }

    fetchData()
  }, [])

  // filtros
  const filteredProducts = listaProductos.filter((producto) => {
    const q = searchTerm.trim().toLowerCase()
    const matchesSearch =
      !q ||
      producto.nombre?.toLowerCase().includes(q) ||
      producto.marca?.toLowerCase().includes(q) ||
      producto.modelo?.toLowerCase().includes(q)

    const matchesCategory = selectedCategory === "todos" || producto.categoria_nombre === selectedCategory

    const matchesUbicacion =
      selectedUbicacion === "todos" ||
      (selectedUbicacion === "exhibicion" && producto.ubicacion.toLowerCase().includes("exhib")) ||
      (selectedUbicacion === "bodega" && producto.ubicacion.toLowerCase().includes("bodega"))

    return matchesSearch && matchesCategory && matchesUbicacion
  })

  const getStockStatus = (cantidad: number, stockMinimo: number = 5) => {
  if (cantidad === 0) 
    return { label: "Agotado", variant: "destructive" as const }

  if (cantidad <= stockMinimo) 
    return { label: "Bajo Stock", variant: "destructive" as const }

  if (cantidad <= stockMinimo * 2) 
    return { label: "Stock Medio", variant: "custom-orange" as const }

  return { label: "Stock Alto", variant: "default" as const }
}


  const getUbicacionBadge = (ubicacion: string) => {
    const normalized = ubicacion?.toLowerCase().trim()
    if (normalized.includes("exhib")) {
      return <Badge className="bg-primary text-primary-foreground">En Exhibición</Badge>
    } else if (normalized.includes("bodega")) {
      return <Badge className="bg-success text-success-foreground">En Bodega</Badge>
    }
    return <Badge className="bg-secondary text-secondary-foreground">{ubicacion}</Badge>
  }

  const handleVerProducto = (producto: any) => {
    setProductoSeleccionado(producto)
    setOpenVer(true)
  }

  const handleEditarProducto = (producto: any) => {
    setProductoEditar(producto)
    setOpen(true)
  }

  const handleEliminarProducto = async (id_producto: number) => {
    try {
      await eliminarProducto(id_producto)
      setListaProductos(prev => prev.filter(p => p.id_producto !== id_producto))
    } catch (error) {
      console.error("Error eliminando producto:", error)
    }
  }

  return (
    <div className="flex-1 space-y-6 p-6 bg-gradient-dashboard min-h-screen">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Gestión de Productos</h1>
          {/* <p className="text-muted-foreground">Administra tu catálogo completo {usuarioActual && ` - Usuario: ${usuarioActual.nombre}`}</p> */}
        </div>

        <Dialog open={open} onOpenChange={(val) => {
          setOpen(val)
          if (!val) setProductoEditar(null) 
        }}>
          <DialogTrigger asChild>
            <Button className="bg-gradient-primary shadow-elevated">
              <Plus className="w-4 h-4 mr-2" />
              {productoEditar ? "Editar Producto" : "Agregar Producto"}
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
                {productoEditar ? "Editar Producto" : "Agregar Nuevo Producto"}
              </DialogTitle>
            </DialogHeader>

            <FormProductos
              categorias={categorias}
              onProductoCreado={(p) => {
                setListaProductos(prev => {
                  const index = prev.findIndex(prod => prod.id_producto === p.id_producto);
                  if (index !== -1) {
                    
                    const newList = [...prev];
                    newList[index] = p;
                    return newList;
                  } else {
                    // Es nuevo producto
                    return [...prev, p];
                  }
                });
              }}
              onClose={() => setOpen(false)}
              productoSeleccionado={productoEditar} 
            />
          </DialogContent>
        </Dialog>
      </div>

      <Card className="shadow-card">
        <CardHeader>
          <CardTitle>Filtros y Búsqueda</CardTitle>
          <CardDescription>Encuentra productos rápidamente usando los filtros</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar por nombre, marca o modelo..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
                id="busqueda"
              />
            </div>

            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue placeholder="Categoría" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todas las categorías</SelectItem>
                {categorias.map((cat) => (
                  <SelectItem key={cat.id_categoria} value={cat.nombre}>
                    {cat.nombre}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={selectedUbicacion} onValueChange={setSelectedUbicacion}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue placeholder="Ubicación" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todas las ubicaciones</SelectItem>
                <SelectItem value="exhibicion">En Exhibición</SelectItem>
                <SelectItem value="bodega">En Bodega</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card className="shadow-card">
        <CardHeader>
          <CardTitle>Lista de Productos ({filteredProducts.length})</CardTitle>
          <CardDescription>Gestiona el inventario completo de productos</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Producto</TableHead>
                  <TableHead>Categoría</TableHead>
                  <TableHead>Precio</TableHead>
                  <TableHead>Ubicación</TableHead>
                  <TableHead>Stock</TableHead>
                  <TableHead>Estado de Stock</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredProducts.map((producto) => {
                  const cantidad = producto.cantidad_disponible ?? producto.cantidad ?? 0
                  const stockStatus = getStockStatus(cantidad)
                  return (
                    <TableRow key={producto.id_producto ?? producto.id} className="hover:bg-muted/50">
                      <TableCell>
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-muted rounded-lg flex items-center justify-center">
                            <Package className="h-5 w-5 text-muted-foreground" />
                          </div>
                          <div>
                            <div className="font-medium">{producto.nombre}</div>
                            <div className="text-sm text-muted-foreground">
                              {producto.marca} - {producto.modelo}
                            </div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>{producto.categoria_nombre ?? "Sin categoría"}</TableCell>
                      <TableCell className="font-medium">${Number(producto.precio).toLocaleString()}</TableCell>
                      <TableCell>{getUbicacionBadge(producto.ubicacion)}</TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <span className="font-medium">{cantidad}</span>
                          <span className="text-sm text-muted-foreground">unidades</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={stockStatus.variant === "custom-orange" ? "outline" : stockStatus.variant}
                          className={stockStatus.variant === "custom-orange" ? "bg-orange-500 text-white" : ""}
                        >
                          {stockStatus.label}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end space-x-2">
                          <Button variant="ghost" size="icon" onClick={() => handleVerProducto(producto)}>
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => handleEditarProducto(producto)}>
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-destructive hover:text-destructive"
                            onClick={() => handleEliminarProducto(producto.id_producto)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <VerProducto
        open={openVer}
        onOpenChange={setOpenVer}
        producto={productoSeleccionado}
      />
    </div>
  )
}

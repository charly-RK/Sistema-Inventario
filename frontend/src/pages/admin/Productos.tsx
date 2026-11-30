import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Plus, Package, Eye, Edit, Trash2, Search, FolderOpen, AlertTriangle, Warehouse, Store, ArrowRightLeft } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Input } from "@/components/ui/input"

import FormProductos from "../../components/productos/form-product"
import FormCategorias from "../../components/productos/form-categorias"
import FormBodegas from "../../components/productos/form-bodegas"
import TransferStock from "../../components/productos/transfer-stock"
import { obtenerProductos, eliminarProducto, type Producto } from "@/services/productos"
import { obtenerCategorias, type Categoria } from "@/services/categorias"
import VerProducto from "../../components/productos/ver-producto"
import { getUsuarioActual, type Usuario as UsuarioAuth } from "@/services/auth";
import { obtenerResumenUbicaciones, moverAExhibicion, moverABodega } from "@/services/ubicaciones"
import { obtenerBodegas, type Bodega } from "@/services/bodegas";

type Usuario = UsuarioAuth;

interface ResumenUbicacion {
  id_producto: number;
  producto: string;
  marca: string;
  modelo: string;
  en_exhibicion: number;
  en_bodega: number;
  total: number;
}

export default function Productos() {
  const [usuarioActual, setUsuarioActual] = useState<Usuario | null>(null);
  const [errorUsuario, setErrorUsuario] = useState(false);

  const [searchTerm, setSearchTerm] = useState("")
  const [selectedCategory, setSelectedCategory] = useState<string>("todos")
  const [selectedUbicacion, setSelectedUbicacion] = useState<string>("todos")
  const [open, setOpen] = useState(false)
  const [openVer, setOpenVer] = useState(false)
  const [openCategorias, setOpenCategorias] = useState(false)
  const [openBodegas, setOpenBodegas] = useState(false)
  const [openConfirmacion, setOpenConfirmacion] = useState(false)
  const [listaProductos, setListaProductos] = useState<Producto[]>([])
  const [categorias, setCategorias] = useState<Categoria[]>([])
  const [bodegas, setBodegas] = useState<Bodega[]>([])
  const [resumenUbicaciones, setResumenUbicaciones] = useState<ResumenUbicacion[]>([])
  const [productoAEliminar, setProductoAEliminar] = useState<Producto | null>(null)
  const [eliminando, setEliminando] = useState(false)
  const [moviendoProducto, setMoviendoProducto] = useState<number | null>(null)
  const [productoSeleccionado, setProductoSeleccionado] = useState<Producto | null>(null)
  const [productoEditar, setProductoEditar] = useState<Producto | null>(null)
  const [productoTransferir, setProductoTransferir] = useState<Producto | null>(null)
  const [openTransfer, setOpenTransfer] = useState(false)

  // Estado de paginación
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 15;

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
        if (productosResp.success && productosResp.productos) {
          setListaProductos(productosResp.productos)
        } else {
          setListaProductos([])
        }

        const categoriasArray = await obtenerCategorias()
        setCategorias(Array.isArray(categoriasArray) ? categoriasArray : [])

        await cargarBodegas()
        await cargarResumenUbicaciones()

      } catch (error) {
        console.error("Error cargando productos o categorías:", error)
        setListaProductos([])
        setCategorias([])
        setBodegas([])
        setResumenUbicaciones([])
      }
    }

    fetchData()
  }, [])

  const cargarBodegas = async () => {
    try {
      const response = await obtenerBodegas();
      if (response.success && response.data) {
        setBodegas(response.data);
      }
    } catch (error) {
      console.error("Error cargando bodegas:", error);
    }
  }

  const cargarResumenUbicaciones = async () => {
    try {
      const response = await obtenerResumenUbicaciones();
      if (response.success && response.data) {
        const resumenProcesado = response.data.map(item => ({
          id_producto: item.id_producto,
          producto: item.producto,
          marca: item.marca,
          modelo: item.modelo,
          en_exhibicion: Number(item.en_exhibicion) || 0,
          en_bodega: Number(item.en_bodega) || 0,
          total: Number(item.total) || 0
        }));

        setResumenUbicaciones(resumenProcesado);
      }
    } catch (error) {
      console.error("Error cargando resumen de ubicaciones:", error);
    }
  }

  const recargarCategorias = async () => {
    try {
      const categoriasArray = await obtenerCategorias()
      setCategorias(Array.isArray(categoriasArray) ? categoriasArray : [])
    } catch (error) {
      console.error("Error recargando categorías:", error)
    }
  }

  const recargarBodegas = async () => {
    await cargarBodegas();
  }

  const recargarProductos = async () => {
    try {
      const productosResp = await obtenerProductos();
      if (productosResp.success && productosResp.productos) {
        setListaProductos(productosResp.productos)
      } else {
        setListaProductos([])
      }
      await cargarResumenUbicaciones()
    } catch (error) {
      console.error("Error recargando productos:", error);
    }
  };

  const handleOpenTransfer = (producto: Producto) => {
    setProductoTransferir(producto)
    setOpenTransfer(true)
  }

  const handleTransferComplete = async () => {
    await recargarProductos()
    setOpenTransfer(false)
    setProductoTransferir(null)
  }

  const getUbicacionInfo = (producto: Producto) => {
    const resumen = resumenUbicaciones.find(r => r.id_producto === producto.id_producto);

    if (resumen) {
      return {
        enExhibicion: resumen.en_exhibicion || 0,
        enBodega: resumen.en_bodega || 0,
        total: resumen.total || producto.cantidad_disponible || 0
      };
    }

    const total = producto.cantidad_disponible || 0;
    const enExhibicion = Math.floor(total * 0.3);
    const enBodega = total - enExhibicion;

    return {
      enExhibicion,
      enBodega,
      total
    };
  }

  const getUbicacionBadge = (producto: Producto) => {
    const ubicacion = getUbicacionInfo(producto);

    if (ubicacion.enExhibicion > 0 && ubicacion.enBodega > 0) {
      return (
        <div className="flex flex-col gap-1">
          <Badge className="bg-green-100 text-green-800 border-green-200 text-xs">
            <Store className="w-3 h-3 mr-1" />
            Exhibición: {ubicacion.enExhibicion}
          </Badge>
          <Badge className="bg-blue-100 text-blue-800 border-blue-200 text-xs">
            <Warehouse className="w-3 h-3 mr-1" />
            Bodega: {ubicacion.enBodega}
          </Badge>
        </div>
      );
    } else if (ubicacion.enExhibicion > 0) {
      return (
        <Badge className="bg-green-100 text-green-800 border-green-200">
          <Store className="w-3 h-3 mr-1" />
          En Exhibición ({ubicacion.enExhibicion})
        </Badge>
      );
    } else if (ubicacion.enBodega > 0) {
      return (
        <Badge className="bg-blue-100 text-blue-800 border-blue-200">
          <Warehouse className="w-3 h-3 mr-1" />
          En Bodega ({ubicacion.enBodega})
        </Badge>
      );
    } else {
      return (
        <Badge variant="outline" className="text-gray-500">
          Sin Stock
        </Badge>
      );
    }
  }

  const calcularTotalesResumen = () => {
    if (resumenUbicaciones.length > 0) {
      return {
        exhibicion: resumenUbicaciones.reduce((sum, item) => sum + (item.en_exhibicion || 0), 0),
        bodega: resumenUbicaciones.reduce((sum, item) => sum + (item.en_bodega || 0), 0),
      }
    }

    return {
      exhibicion: listaProductos.reduce((sum, producto) => {
        const ubicacion = getUbicacionInfo(producto);
        return sum + ubicacion.enExhibicion;
      }, 0),
      bodega: listaProductos.reduce((sum, producto) => {
        const ubicacion = getUbicacionInfo(producto);
        return sum + ubicacion.enBodega;
      }, 0),
    }
  }

  const filteredProducts = listaProductos.filter((producto) => {
    const q = searchTerm.trim().toLowerCase()
    const matchesSearch =
      !q ||
      producto.nombre?.toLowerCase().includes(q) ||
      producto.marca?.toLowerCase().includes(q) ||
      producto.modelo?.toLowerCase().includes(q)

    const categoriaPrincipal = producto.categorias?.[0]?.nombre || "Sin categoría"
    const matchesCategory = selectedCategory === "todos" || categoriaPrincipal === selectedCategory

    const ubicacion = getUbicacionInfo(producto)
    let matchesUbicacion = true

    if (selectedUbicacion === "exhibicion") {
      matchesUbicacion = ubicacion.enExhibicion > 0
    } else if (selectedUbicacion === "bodega") {
      matchesUbicacion = ubicacion.enBodega > 0
    }

    return matchesSearch && matchesCategory && matchesUbicacion
  })

  const getStockStatus = (producto: Producto) => {
    const cantidad = producto.cantidad_disponible
    const stockMinimo = producto.stock_minimo || 10

    if (cantidad === 0)
      return { label: "Agotado", variant: "destructive" as const }

    if (cantidad <= stockMinimo)
      return { label: "Bajo Stock", variant: "destructive" as const }

    if (cantidad <= stockMinimo * 2)
      return { label: "Stock Medio", variant: "custom-orange" as const }

    return { label: "Stock Alto", variant: "default" as const }
  }

  const handleVerProducto = (producto: Producto) => {
    setProductoSeleccionado(producto)
    setOpenVer(true)
  }

  const handleEditarProducto = (producto: Producto) => {
    setProductoEditar(producto)
    setOpen(true)
  }

  const handleAbrirConfirmacion = (producto: Producto) => {
    setProductoAEliminar(producto)
    setOpenConfirmacion(true)
  }

  const handleConfirmarEliminar = async () => {
    if (!productoAEliminar) return;

    setEliminando(true);
    try {
      await eliminarProducto(productoAEliminar.id_producto);
      await recargarProductos();
      setOpenConfirmacion(false);
      setProductoAEliminar(null);
    } catch (error) {
      console.error("Error eliminando producto:", error);
      alert("Error al eliminar el producto");
    } finally {
      setEliminando(false);
    }
  }

  const handleCancelarEliminar = () => {
    setOpenConfirmacion(false);
    setProductoAEliminar(null);
    setEliminando(false);
  }

  // Resetear a la primera página cuando cambian los filtros de búsqueda
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, selectedCategory, selectedUbicacion]);

  // Lógica de paginación
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredProducts.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
    }
  };

  const totales = calcularTotalesResumen();
  const totalStock = listaProductos.reduce((sum, producto) => sum + (producto.cantidad_disponible || 0), 0);

  return (
    <div className="flex-1 space-y-6 p-6 bg-gradient-dashboard min-h-screen">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Gestión de Productos</h1>
          <p className="text-muted-foreground mt-1">
            Controla el inventario y ubicación de tus productos
          </p>
        </div>

        <div className="flex gap-3">
          <Dialog open={openCategorias} onOpenChange={setOpenCategorias}>
            <DialogTrigger asChild>
              <Button variant="outline" className="border-blue-600 text-blue-600">
                <FolderOpen className="w-4 h-4 mr-2" />
                Agregar Categoría
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-blue-400 bg-clip-text text-transparent">
                  Gestión de Categorías
                </DialogTitle>
              </DialogHeader>

              <FormCategorias
                onClose={() => setOpenCategorias(false)}
                onCategoriaCreada={() => {
                  recargarCategorias();
                }}
              />
            </DialogContent>
          </Dialog>

          <Dialog open={openBodegas} onOpenChange={setOpenBodegas}>
            <DialogTrigger asChild>
              <Button variant="outline" className="border-indigo-600 text-indigo-600">
                <Warehouse className="w-4 h-4 mr-2" />
                Gestionar Bodegas
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-indigo-400 bg-clip-text text-transparent">
                  Gestión de Bodegas
                </DialogTitle>
              </DialogHeader>

              <FormBodegas
                onClose={() => setOpenBodegas(false)}
                onBodegaCreada={() => {
                  recargarBodegas();
                }}
              />
            </DialogContent>
          </Dialog>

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
                onProductoCreado={async (p) => {
                  await recargarProductos();
                  setOpen(false);
                  setProductoEditar(null);
                }}
                onClose={() => {
                  setOpen(false);
                  setProductoEditar(null);
                }}
                productoSeleccionado={productoEditar}
              />
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-green-50 border-green-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-green-800">En Exhibición</p>
                <p className="text-2xl font-bold text-green-600">{totales.exhibicion}</p>
              </div>
              <Store className="w-8 h-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-blue-800">En Bodega</p>
                <p className="text-2xl font-bold text-blue-600">{totales.bodega}</p>
              </div>
              <Warehouse className="w-8 h-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-purple-50 border-purple-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-purple-800">Total Stock</p>
                <p className="text-2xl font-bold text-purple-600">{totalStock}</p>
              </div>
              <Package className="w-8 h-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>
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
                  <TableHead>Stock Mínimo</TableHead>
                  <TableHead>Estado de Stock</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {currentItems.map((producto) => {
                  const stockStatus = getStockStatus(producto)
                  const categoriaPrincipal = producto.categorias?.[0]?.nombre || "Sin categoría"
                  const ubicacionInfo = getUbicacionInfo(producto)

                  return (
                    <TableRow key={producto.id_producto} className="hover:bg-muted/50">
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
                      <TableCell>{categoriaPrincipal}</TableCell>
                      <TableCell className="font-medium">${Number(producto.precio).toLocaleString()}</TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          {getUbicacionBadge(producto)}
                          <div className="flex gap-1 mt-1">
                            <div className="flex gap-1 mt-1">
                              <Button
                                size="sm"
                                variant="outline"
                                className="h-7 text-xs w-full bg-slate-50 hover:bg-slate-200 border-slate-200 text-slate-700 hover:text-slate-900 font-medium"
                                onClick={() => handleOpenTransfer(producto)}
                              >
                                <ArrowRightLeft className="w-3 h-3 mr-1.5" />
                                Transferir
                              </Button>
                            </div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="flex items-center space-x-2">
                            <span className="font-medium">{producto.cantidad_disponible}</span>
                            <span className="text-sm text-muted-foreground">unidades</span>
                          </div>
                          <div className="text-xs text-muted-foreground">
                            Exh: {ubicacionInfo.enExhibicion} | Bod: {ubicacionInfo.enBodega}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm text-muted-foreground">
                          {producto.stock_minimo || 10} unidades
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
                            onClick={() => handleAbrirConfirmacion(producto)}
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

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between mt-4">
              <div className="text-sm text-gray-500">
                Mostrando {indexOfFirstItem + 1} a {Math.min(indexOfLastItem, filteredProducts.length)} de {filteredProducts.length} productos
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                >
                  Anterior
                </Button>
                <div className="flex items-center px-2">
                  Página {currentPage} de {totalPages}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                >
                  Siguiente
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={openConfirmacion} onOpenChange={setOpenConfirmacion}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-destructive">
              <AlertTriangle className="h-5 w-5" />
              Confirmar Eliminación
            </DialogTitle>
            <DialogDescription className="pt-4">
              <div className="space-y-4">
                <p className="font-medium text-foreground">
                  ¿Estás seguro de que quieres eliminar el siguiente producto?
                </p>
                {productoAEliminar && (
                  <div className="bg-muted p-4 rounded-lg">
                    <div className="font-semibold">{productoAEliminar.nombre}</div>
                    <div className="text-sm text-muted-foreground">
                      {productoAEliminar.marca} - {productoAEliminar.modelo}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      Categoría: {productoAEliminar.categorias?.[0]?.nombre || "Sin categoría"}
                    </div>
                  </div>
                )}
                <p className="text-destructive font-medium">
                  Esta acción no se puede deshacer y se perderán todos los datos del producto.
                </p>
              </div>
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex gap-2 sm:gap-0 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={handleCancelarEliminar}
              disabled={eliminando}
            >
              Cancelar
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={handleConfirmarEliminar}
              disabled={eliminando}
            >
              {eliminando ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Eliminando...
                </>
              ) : (
                "Eliminar Producto"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <VerProducto
        open={openVer}
        onOpenChange={setOpenVer}
        producto={productoSeleccionado}
      />

      {openTransfer && (
        <TransferStock
          open={openTransfer}
          onClose={() => setOpenTransfer(false)}
          producto={productoTransferir}
          onTransferComplete={handleTransferComplete}
        />
      )}
    </div>
  )
}
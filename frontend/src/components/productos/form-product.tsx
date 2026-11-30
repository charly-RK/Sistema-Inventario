import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Package, Upload, X, Plus, Save, Warehouse, Store } from "lucide-react"
import { 
  crearProducto, 
  actualizarProducto, 
  type Producto,
  type CrearProductoData,
  type ActualizarProductoData
} from "../../services/productos"
import { getUsuarioActual, type Usuario as UsuarioAuth } from "@/services/auth";
import { obtenerCategorias, type Categoria } from "@/services/categorias";
import { obtenerBodegas, type Bodega } from "@/services/bodegas";
import { obtenerResumenUbicaciones, redistribuirStock, type ResumenUbicacion } from "@/services/ubicaciones";

type Usuario = UsuarioAuth;

interface FormProductosProps {
  categorias: Categoria[]
  onClose: () => void
  onProductoCreado?: (producto: Producto) => void
  productoSeleccionado?: Producto | null
}

interface ErroresFormulario {
  nombre?: string;
  marca?: string;
  modelo?: string;
  precio?: string;
  descripcion?: string;
  cantidad_disponible?: string;
  stock_minimo?: string;
  general?: string;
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
    id_categoria: "",
    precio: "",
    descripcion: "",
    cantidad_disponible: "",
    stock_minimo: "10",
    id_bodega_inicial: "",
    distribucion_exhibicion: "0",
  })

  const [imageFiles, setImageFiles] = useState<File[]>([])
  const [imagePreviews, setImagePreviews] = useState<string[]>([])
  const [imagenesExistentes, setImagenesExistentes] = useState<{id_imagen: number, url: string}[]>([])
  const [imagenesAEliminar, setImagenesAEliminar] = useState<number[]>([])
  const [loading, setLoading] = useState(false)
  const [errores, setErrores] = useState<ErroresFormulario>({})
  const [bodegas, setBodegas] = useState<Bodega[]>([])
  const [resumenUbicaciones, setResumenUbicaciones] = useState<ResumenUbicacion[]>([])
  const [usuarioActual, setUsuarioActual] = useState<Usuario | null>(null);
  const [errorUsuario, setErrorUsuario] = useState(false);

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
    const cargarDatos = async () => {
      try {
        const response = await obtenerBodegas();
        if (response.success && response.data) {
          setBodegas(response.data);
        }
        
        // Cargar resumen de ubicaciones para edición
        const resumenResp = await obtenerResumenUbicaciones();
        if (resumenResp.success && resumenResp.data) {
          setResumenUbicaciones(resumenResp.data);
        }
      } catch (error) {
        console.error("Error cargando datos:", error);
      }
    };
    cargarDatos();
  }, []);

  useEffect(() => {
    if (productoSeleccionado) {
      // Buscar ubicación actual del producto
      const ubicacionActual = resumenUbicaciones.find(r => r.id_producto === productoSeleccionado.id_producto);
      
      setProducto({
        nombre: productoSeleccionado.nombre || "",
        marca: productoSeleccionado.marca || "",
        modelo: productoSeleccionado.modelo || "",
        id_categoria: productoSeleccionado.categorias?.[0]?.id_categoria
          ? String(productoSeleccionado.categorias[0].id_categoria)
          : "",
        precio: String(productoSeleccionado.precio || ""),
        descripcion: productoSeleccionado.descripcion || "",
        cantidad_disponible: String(productoSeleccionado.cantidad_disponible || 0),
        stock_minimo: String(productoSeleccionado.stock_minimo || 10),
        id_bodega_inicial: "",
        distribucion_exhibicion: ubicacionActual ? String(ubicacionActual.en_exhibicion) : "0",
      });

      if (productoSeleccionado.imagenes?.length > 0) {
        const imgs = productoSeleccionado.imagenes.map((img: any) => ({
          id_imagen: img.id_imagen,
          url: img.url.startsWith("http") ? img.url : `http://localhost:5000${img.url}`
        }));
        setImagenesExistentes(imgs);
        setImagePreviews(imgs.map((i) => i.url));
      } else {
        setImagenesExistentes([]);
        setImagePreviews([]);
      }

      setImageFiles([]);
      setImagenesAEliminar([]);
    } else {
      setProducto({
        nombre: "",
        marca: "",
        modelo: "",
        id_categoria: "",
        precio: "",
        descripcion: "",
        cantidad_disponible: "",
        stock_minimo: "10",
        id_bodega_inicial: "",
        distribucion_exhibicion: "0",
      });
      setImageFiles([]);
      setImagePreviews([]);
      setImagenesExistentes([]);
      setImagenesAEliminar([]);
    }
    
    setErrores({});
  }, [productoSeleccionado, resumenUbicaciones]);

  const bodegasAlmacenamiento = bodegas.filter(b => b.tipo === 'bodega');
  const bodegasExhibicion = bodegas.filter(b => b.tipo === 'exhibicion');

  const cantidadEnBodega = Math.max(
    0, 
    Number(producto.cantidad_disponible) - Number(producto.distribucion_exhibicion)
  );

  const validarCampo = (nombre: string, valor: string) => {
    const nuevosErrores = { ...errores };
    
    switch (nombre) {
      case 'nombre':
        if (!valor.trim()) {
          nuevosErrores.nombre = 'El nombre es obligatorio';
        } else if (valor.trim().length < 2) {
          nuevosErrores.nombre = 'El nombre debe tener al menos 2 caracteres';
        } else {
          delete nuevosErrores.nombre;
        }
        break;
        
      case 'marca':
        if (!valor.trim()) {
          nuevosErrores.marca = 'La marca es obligatoria';
        } else if (valor.trim().length < 2) {
          nuevosErrores.marca = 'La marca debe tener al menos 2 caracteres';
        } else {
          delete nuevosErrores.marca;
        }
        break;
        
      case 'modelo':
        if (!valor.trim()) {
          nuevosErrores.modelo = 'El modelo es obligatorio';
        } else {
          delete nuevosErrores.modelo;
        }
        break;
        
      case 'precio':
        if (!valor) {
          nuevosErrores.precio = 'El precio es obligatorio';
        } else {
          const precioNum = Number(valor);
          if (isNaN(precioNum) || precioNum < 0) {
            nuevosErrores.precio = 'El precio debe ser un número mayor o igual a 0';
          } else if (precioNum > 1000000) {
            nuevosErrores.precio = 'El precio no puede ser mayor a 1,000,000';
          } else {
            delete nuevosErrores.precio;
          }
        }
        break;
        
      case 'descripcion':
        if (!valor.trim()) {
          nuevosErrores.descripcion = 'La descripción es obligatoria';
        } else if (valor.trim().length < 10) {
          nuevosErrores.descripcion = 'La descripción debe tener al menos 10 caracteres';
        } else if (valor.trim().length > 500) {
          nuevosErrores.descripcion = 'La descripción no puede tener más de 500 caracteres';
        } else {
          delete nuevosErrores.descripcion;
        }
        break;
        
      case 'cantidad_disponible':
        if (valor) {
          const cantidadNum = Number(valor);
          if (isNaN(cantidadNum) || cantidadNum < 0) {
            nuevosErrores.cantidad_disponible = 'La cantidad debe ser un número mayor o igual a 0';
          } else if (!Number.isInteger(cantidadNum)) {
            nuevosErrores.cantidad_disponible = 'La cantidad debe ser un número entero';
          } else if (cantidadNum > 100000) {
            nuevosErrores.cantidad_disponible = 'La cantidad no puede ser mayor a 100,000';
          } else {
            delete nuevosErrores.cantidad_disponible;
          }
        } else {
          delete nuevosErrores.cantidad_disponible;
        }
        break;

      case 'stock_minimo':
        if (valor) {
          const stockMinimoNum = Number(valor);
          if (isNaN(stockMinimoNum) || stockMinimoNum < 0) {
            nuevosErrores.stock_minimo = 'El stock mínimo debe ser un número mayor o igual a 0';
          } else if (!Number.isInteger(stockMinimoNum)) {
            nuevosErrores.stock_minimo = 'El stock mínimo debe ser un número entero';
          } else if (stockMinimoNum > 10000) {
            nuevosErrores.stock_minimo = 'El stock mínimo no puede ser mayor a 10,000';
          } else {
            delete nuevosErrores.stock_minimo;
          }
        } else {
          delete nuevosErrores.stock_minimo;
        }
        break;
    }
    
    setErrores(nuevosErrores);
  };

  const handleChange = (campo: string, valor: string) => {
    setProducto(prev => ({ ...prev, [campo]: valor }));
    validarCampo(campo, valor);
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const newFiles: File[] = [];
    const newPreviews: string[] = [];

    setErrores(prev => ({ ...prev, general: undefined }));

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      
      if (!file.type.startsWith('image/')) {
        setErrores(prev => ({ 
          ...prev, 
          general: 'Solo se permiten archivos de imagen (JPG, PNG, GIF)' 
        }));
        continue;
      }

      if (file.size > 5 * 1024 * 1024) {
        setErrores(prev => ({ 
          ...prev, 
          general: `La imagen "${file.name}" no puede ser mayor a 5MB` 
        }));
        continue;
      }

      newFiles.push(file);
      
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreviews(prev => [...prev, reader.result as string]);
      };
      reader.readAsDataURL(file);
    }

    if (newFiles.length > 0) {
      setImageFiles(prev => [...prev, ...newFiles]);
    }
  }

  const removeImage = (index: number) => {
    const totalExistentes = imagenesExistentes.length;

    if (index < totalExistentes) {
      setImagenesAEliminar((prev) => [...prev, imagenesExistentes[index].id_imagen]);
      setImagenesExistentes((prev) => prev.filter((_, i) => i !== index));
    } else {
      const newIndex = index - totalExistentes;
      setImageFiles((prev) => prev.filter((_, i) => i !== newIndex));
    }

    setImagePreviews((prev) => prev.filter((_, i) => i !== index));
  }

  const validarFormulario = (): boolean => {
    const nuevosErrores: ErroresFormulario = {};

    if (!producto.nombre.trim()) {
      nuevosErrores.nombre = 'El nombre es obligatorio';
    } else if (producto.nombre.trim().length < 2) {
      nuevosErrores.nombre = 'El nombre debe tener al menos 2 caracteres';
    }

    if (!producto.marca.trim()) {
      nuevosErrores.marca = 'La marca es obligatoria';
    } else if (producto.marca.trim().length < 2) {
      nuevosErrores.marca = 'La marca debe tener al menos 2 caracteres';
    }

    if (!producto.modelo.trim()) {
      nuevosErrores.modelo = 'El modelo es obligatorio';
    }

    if (!producto.precio) {
      nuevosErrores.precio = 'El precio es obligatorio';
    } else {
      const precioNum = Number(producto.precio);
      if (isNaN(precioNum) || precioNum < 0) {
        nuevosErrores.precio = 'El precio debe ser un número mayor o igual a 0';
      }
    }

    if (!producto.descripcion.trim()) {
      nuevosErrores.descripcion = 'La descripción es obligatoria';
    } else if (producto.descripcion.trim().length < 10) {
      nuevosErrores.descripcion = 'La descripción debe tener al menos 10 caracteres';
    }

    if (producto.cantidad_disponible) {
      const cantidadNum = Number(producto.cantidad_disponible);
      if (isNaN(cantidadNum) || cantidadNum < 0 || !Number.isInteger(cantidadNum)) {
        nuevosErrores.cantidad_disponible = 'La cantidad debe ser un número entero mayor o igual a 0';
      }
    }

    if (producto.stock_minimo) {
      const stockMinimoNum = Number(producto.stock_minimo);
      if (isNaN(stockMinimoNum) || stockMinimoNum < 0 || !Number.isInteger(stockMinimoNum)) {
        nuevosErrores.stock_minimo = 'El stock mínimo debe ser un número entero mayor o igual a 0';
      }
    }

    const cantidadExhibicion = Number(producto.distribucion_exhibicion);
    const cantidadTotal = Number(producto.cantidad_disponible);
    
    if (cantidadExhibicion > cantidadTotal) {
      nuevosErrores.general = 'La cantidad en exhibición no puede ser mayor al stock total';
    }

    setErrores(nuevosErrores);
    return Object.keys(nuevosErrores).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    if (!validarFormulario()) {
      setLoading(false);
      return;
    }

    try {
      const productoData: any = {
        nombre: producto.nombre.trim(),
        marca: producto.marca.trim(),
        modelo: producto.modelo.trim(),
        descripcion: producto.descripcion.trim(),
        precio: Number(producto.precio),
        cantidad_disponible: Number(producto.cantidad_disponible) || 0,
        stock_minimo: Number(producto.stock_minimo) || 10,
        id_categoria: producto.id_categoria ? Number(producto.id_categoria) : undefined,
        imagenes: imageFiles.length > 0 ? imageFiles : undefined,
      };

      // Para productos nuevos: agregar información de ubicación inicial
      if (!productoSeleccionado && Number(producto.cantidad_disponible) > 0) {
        productoData.ubicacion_inicial = {
          id_bodega_almacen: producto.id_bodega_inicial ? Number(producto.id_bodega_inicial) : null,
          cantidad_exhibicion: Number(producto.distribucion_exhibicion) || 0,
          cantidad_bodega: cantidadEnBodega
        };
      }

      // Para actualización: agregar información de imágenes
      if (productoSeleccionado) {
        productoData.eliminarImagenesIds = imagenesAEliminar.length > 0 ? imagenesAEliminar : undefined;
        productoData.nuevasImagenes = imageFiles.length > 0 ? imageFiles : undefined;
      }

      let response;
      if (productoSeleccionado) {
        response = await actualizarProducto(productoSeleccionado.id_producto, productoData);
      } else {
        response = await crearProducto(productoData);
      }

      if (response?.success && response.producto) {
        // Si es edición y hay cambios en distribución, aplicar redistribución
        if (productoSeleccionado && Number(producto.cantidad_disponible) > 0) {
          const distribucionResponse = await redistribuirStock(
            productoSeleccionado.id_producto,
            Number(producto.distribucion_exhibicion) || 0,
            cantidadEnBodega
          );
          
          if (!distribucionResponse.success) {
            console.error("Error en redistribución:", distribucionResponse.message);
            setErrores({ general: "Producto guardado pero error en redistribución: " + distribucionResponse.message });
            return;
          }
        }
        
        onProductoCreado?.(response.producto);
        setTimeout(() => onClose(), 1200);
      } else {
        setErrores({ general: response?.message || "Error al guardar el producto" });
      }
    } catch (error) {
      console.error("Error al guardar producto:", error);
      setErrores({ general: "Error al enviar los datos al servidor." });
    } finally {
      setLoading(false);
    }
  }

  const hayErroresEnCampos = Object.keys(errores).some(key => key !== 'general');

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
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
              <Input 
                id="nombre" 
                value={producto.nombre} 
                onChange={(e) => handleChange('nombre', e.target.value)} 
                required 
                className={errores.nombre ? "border-red-500" : ""}
              />
              {errores.nombre && <p className="text-red-500 text-xs mt-1">{errores.nombre}</p>}
            </div>
            
            <div>
              <Label htmlFor="marca">Marca *</Label>
              <Input 
                id="marca" 
                value={producto.marca} 
                onChange={(e) => handleChange('marca', e.target.value)} 
                required 
                className={errores.marca ? "border-red-500" : ""}
              />
              {errores.marca && <p className="text-red-500 text-xs mt-1">{errores.marca}</p>}
            </div>
            
            <div>
              <Label htmlFor="modelo">Modelo *</Label>
              <Input 
                id="modelo" 
                value={producto.modelo} 
                onChange={(e) => handleChange('modelo', e.target.value)} 
                required 
                className={errores.modelo ? "border-red-500" : ""}
              />
              {errores.modelo && <p className="text-red-500 text-xs mt-1">{errores.modelo}</p>}
            </div>
            
            <div>
              <Label htmlFor="categoria">Categoría</Label>
              <Select 
                value={producto.id_categoria} 
                onValueChange={(v) => setProducto(prev => ({ ...prev, id_categoria: v }))}
              >
                <SelectTrigger id="categoria">
                  <SelectValue placeholder="Seleccionar categoría" />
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

          <div>
            <Label htmlFor="descripcion">Descripción *</Label>
            <Textarea 
              id="descripcion" 
              value={producto.descripcion} 
              onChange={(e) => handleChange('descripcion', e.target.value)} 
              required 
              className={errores.descripcion ? "border-red-500" : ""}
              placeholder="Describe las características principales del producto..."
            />
            <div className="flex justify-between">
              {errores.descripcion && <p className="text-red-500 text-xs mt-1">{errores.descripcion}</p>}
              <p className="text-xs text-gray-500 mt-1 ml-auto">
                {producto.descripcion.length}/500 caracteres
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Precios y Stock</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <Label htmlFor="precio">Precio de Venta *</Label>
            <Input 
              id="precio" 
              type="number" 
              step="0.01" 
              min="0"
              value={producto.precio} 
              onChange={(e) => handleChange('precio', e.target.value)} 
              required 
              className={errores.precio ? "border-red-500" : ""}
              placeholder="0.00"
            />
            {errores.precio && <p className="text-red-500 text-xs mt-1">{errores.precio}</p>}
          </div>
          
          {/* <div>
            <Label htmlFor="cantidad_disponible">
              {productoSeleccionado ? "Stock Actual" : "Stock Inicial"}
            </Label>
            <Input 
              id="cantidad_disponible" 
              type="number" 
              min="0"
              step="1"
              value={producto.cantidad_disponible} 
              onChange={(e) => handleChange('cantidad_disponible', e.target.value)} 
              className={errores.cantidad_disponible ? "border-red-500" : ""}
              placeholder="0"
              disabled={!!productoSeleccionado}
              required
            />
            {errores.cantidad_disponible && <p className="text-red-500 text-xs mt-1">{errores.cantidad_disponible}</p>}
            <p className="text-xs text-gray-500 mt-1">
              {productoSeleccionado 
                ? "El stock se actualiza automáticamente con compras" 
                : "Stock inicial del producto"}
            </p>
          </div> */}

          <div>
            <Label htmlFor="stock_minimo">Stock Mínimo</Label>
            <Input 
              id="stock_minimo" 
              type="number" 
              min="0"
              step="1"
              value={producto.stock_minimo} 
              onChange={(e) => handleChange('stock_minimo', e.target.value)} 
              className={errores.stock_minimo ? "border-red-500" : ""}
              placeholder="10"
            />
            {errores.stock_minimo && <p className="text-red-500 text-xs mt-1">{errores.stock_minimo}</p>}
          </div>
        </CardContent>
      </Card>

      {Number(producto.cantidad_disponible) > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Warehouse className="h-5 w-5" />
              Distribución del Stock
            </CardTitle>
            <CardDescription>
              {productoSeleccionado 
                ? "Edita cómo distribuir el stock entre bodega y exhibición" 
                : "Define cómo quieres distribuir el stock inicial entre bodega y exhibición"}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {!productoSeleccionado && (
                <div>
                  <Label htmlFor="id_bodega_inicial">Bodega de Almacenamiento</Label>
                  <Select 
                    value={producto.id_bodega_inicial} 
                    onValueChange={(v) => setProducto(prev => ({ ...prev, id_bodega_inicial: v }))}
                  >
                    <SelectTrigger id="id_bodega_inicial">
                      <SelectValue placeholder="Seleccionar bodega" />
                    </SelectTrigger>
                    <SelectContent>
                      {bodegasAlmacenamiento.map((bodega) => (
                        <SelectItem key={bodega.id_bodega} value={String(bodega.id_bodega)}>
                          {bodega.nombre}
                          {bodega.descripcion && ` - ${bodega.descripcion}`}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-gray-500 mt-1">
                    Selecciona la bodega donde se almacenará el inventario
                  </p>
                </div>
              )}

              <div>
                <Label htmlFor="distribucion_exhibicion">
                  Cantidad para Exhibición
                </Label>
                <Input 
                  id="distribucion_exhibicion" 
                  type="number" 
                  min="0"
                  max={producto.cantidad_disponible}
                  step="1"
                  value={producto.distribucion_exhibicion} 
                  onChange={(e) => handleChange('distribucion_exhibicion', e.target.value)} 
                  placeholder="0"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Máximo: {producto.cantidad_disponible} unidades
                </p>
              </div>
            </div>

            <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
              <h4 className="font-semibold text-blue-800 mb-2">Resumen de Distribución</h4>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <Store className="w-4 h-4 text-green-600" />
                  <span className="text-green-700 font-medium">
                    En Exhibición: {producto.distribucion_exhibicion} unidades
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Warehouse className="w-4 h-4 text-blue-600" />
                  <span className="text-blue-700 font-medium">
                    En Bodega: {cantidadEnBodega} unidades
                  </span>
                </div>
              </div>
              <div className="mt-2 text-xs text-blue-600">
                Total: {producto.cantidad_disponible} unidades
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Imágenes</CardTitle>
          <CardDescription>Las imágenes son opcionales. Formatos permitidos: JPG, PNG, GIF. Máximo 5MB por imagen.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="mb-2">
            <input 
              type="file" 
              id="imagen-upload" 
              accept="image/*" 
              onChange={handleImageChange} 
              className="hidden" 
              multiple
            />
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

      {errores.general && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-700 text-sm">{errores.general}</p>
        </div>
      )}

      <div className="flex gap-3 pt-4 border-t">
        <Button type="button" variant="outline" className="flex-1" onClick={onClose}>
          Cancelar
        </Button>
        <Button 
          type="submit" 
          className="flex-1 bg-gradient-primary" 
          disabled={loading || hayErroresEnCampos} 
        >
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
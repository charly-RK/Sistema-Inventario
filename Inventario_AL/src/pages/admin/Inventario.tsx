import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Progress } from "@/components/ui/progress"
import { Button } from "@/components/ui/button"
import { Download, FileText, AlertTriangle, Package, Warehouse, TrendingDown } from "lucide-react"
import { obtenerDatosInventario, type DatosInventario } from "@/services/inventario"
import ToastService from "@/services/toast"

export default function Inventario() {
  const [datos, setDatos] = useState<DatosInventario | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    try {
      setLoading(true);
      const data = await obtenerDatosInventario();
      setDatos(data);
    } catch (error) {
      ToastService.error("Error al cargar datos de inventario");
    } finally {
      setLoading(false);
    }
  };

  const exportarExcel = () => {
    if (!datos) return;

    // Crear datos para Excel
    let csvContent = "Inventario - " + new Date().toLocaleDateString() + "\n\n";
    csvContent += "Categoría,Total Productos,Cantidad Total,Valor Total,Exhibición,Bodega,Stock Bajo\n";
    
    datos.porCategoria.forEach(cat => {
      csvContent += `${cat.categoria},${cat.total_productos},${cat.cantidad_total},${cat.valor_total},${cat.exhibicion},${cat.bodega},${cat.stock_bajo}\n`;
    });

    // Crear y descargar archivo
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `inventario_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    ToastService.success("Reporte exportado correctamente");
  };

  const generarReporte = () => {
    if (!datos) return;

    const contenido = `
      REPORTE DE INVENTARIO
      Fecha: ${new Date().toLocaleDateString()}
      
      RESUMEN GENERAL
      Total Productos: ${datos.resumen.totalProductos}
      Valor Total: $${datos.resumen.valorTotal.toLocaleString()}
      En Exhibición: ${datos.resumen.enExhibicion.cantidad} unidades
      Stock Bajo: ${datos.resumen.stockBajo} productos
      
      INVENTARIO POR CATEGORÍA
      ${datos.porCategoria.map(cat => `
        ${cat.categoria}:
          - Total: ${cat.cantidad_total} unidades
          - Valor: $${cat.valor_total.toLocaleString()}
          - Exhibición: ${cat.exhibicion} | Bodega: ${cat.bodega}
          - Stock bajo: ${cat.stock_bajo} productos
      `).join('\n')}
      
      ALERTAS DE STOCK
      ${datos.alertasStock.map(a => `
        ${a.producto} (${a.categoria}):
          - Actual: ${a.actual} | Mínimo: ${a.minimo}
          - Criticidad: ${a.criticidad.toUpperCase()}
      `).join('\n')}
    `;

    const ventana = window.open("", "_blank");
    if (ventana) {
      ventana.document.write(`<pre>${contenido}</pre>`);
      ventana.document.close();
      ventana.print();
    }
  };

  const getCriticidadBadge = (criticidad: string) => {
    const variants = {
      alta: "destructive",
      media: "outline", 
      baja: "secondary"
    } as const
    
    return <Badge variant={variants[criticidad as keyof typeof variants]}>{criticidad.toUpperCase()}</Badge>
  }

  return (
    <div className="flex-1 space-y-6 p-6 bg-gradient-dashboard min-h-screen">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Gestión de Inventario</h1>
          <p className="text-muted-foreground">
            Control detallado del stock en exhibición y bodega
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline" onClick={generarReporte} disabled={loading || !datos}>
            <FileText className="w-4 h-4 mr-2" />
            Generar Reporte
          </Button>
          <Button className="bg-gradient-primary" onClick={exportarExcel} disabled={loading || !datos}>
            <Download className="w-4 h-4 mr-2" />
            Exportar Excel
          </Button>
        </div>
      </div>

      <Tabs defaultValue="resumen" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="resumen">Resumen General</TabsTrigger>
          <TabsTrigger value="ubicaciones">Por Ubicación</TabsTrigger>
          <TabsTrigger value="alertas">Alertas de Stock</TabsTrigger>
        </TabsList>

        <TabsContent value="resumen" className="space-y-6">
          {loading ? (
            <div className="text-center py-8 text-muted-foreground">Cargando datos de inventario...</div>
          ) : datos ? (
            <>
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card className="shadow-card">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Productos Total</CardTitle>
                <Package className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                    <div className="text-2xl font-bold">{datos.resumen.totalProductos}</div>
                <p className="text-xs text-muted-foreground">En todas las ubicaciones</p>
              </CardContent>
            </Card>
            <Card className="shadow-card">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Valor Total</CardTitle>
                <div className="text-success">$</div>
              </CardHeader>
              <CardContent>
                    <div className="text-2xl font-bold">
                      ${datos.resumen.valorTotal.toLocaleString("es-ES", { minimumFractionDigits: 2 })}
                    </div>
                <p className="text-xs text-muted-foreground">Valor del inventario</p>
              </CardContent>
            </Card>
            <Card className="shadow-card">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">En Exhibición</CardTitle>
                <Warehouse className="h-4 w-4 text-primary" />
              </CardHeader>
              <CardContent>
                    <div className="text-2xl font-bold">{datos.resumen.enExhibicion.cantidad}</div>
                    <p className="text-xs text-muted-foreground">
                      {datos.resumen.totalProductos > 0 
                        ? Math.round((datos.resumen.enExhibicion.cantidad / datos.resumen.totalProductos) * 100) 
                        : 0}% del inventario
                    </p>
              </CardContent>
            </Card>
            <Card className="shadow-card">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Stock Bajo</CardTitle>
                <AlertTriangle className="h-4 w-4 text-warning" />
              </CardHeader>
              <CardContent>
                    <div className="text-2xl font-bold text-warning">{datos.resumen.stockBajo}</div>
                <p className="text-xs text-muted-foreground">Productos bajo mínimo</p>
              </CardContent>
            </Card>
          </div>

          {/* Inventory by Category */}
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle>Inventario por Categoría</CardTitle>
              <CardDescription>Distribución del stock por tipo de producto</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                    {datos.porCategoria.length > 0 ? (
                      datos.porCategoria.map((item) => {
                        const total = parseInt(item.cantidad_total.toString()) || 0;
                        const exhibicion = parseInt(item.exhibicion.toString()) || 0;
                        const bodega = parseInt(item.bodega.toString()) || 0;
                        return (
                  <div key={item.categoria} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                                <h4 className="font-medium">{item.categoria || "Sin categoría"}</h4>
                        <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                                  <span>Total: {total} unidades</span>
                                  <span>Valor: ${parseFloat(item.valor_total.toString()).toLocaleString()}</span>
                                  {item.stock_bajo > 0 && (
                            <Badge variant="destructive" className="text-xs">
                                      {item.stock_bajo} bajo stock
                            </Badge>
                          )}
                        </div>
                      </div>
                      <div className="text-right space-y-1">
                        <div className="flex items-center space-x-2 text-sm">
                                  <span className="text-primary">Exhibición: {exhibicion}</span>
                                  <span className="text-success">Bodega: {bodega}</span>
                        </div>
                      </div>
                    </div>
                            {total > 0 && (
                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span>Exhibición</span>
                                    <span>{Math.round((exhibicion / total) * 100)}%</span>
                        </div>
                        <Progress 
                                    value={(exhibicion / total) * 100} 
                          className="h-2"
                        />
                      </div>
                      <div className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span>Bodega</span>
                                    <span>{Math.round((bodega / total) * 100)}%</span>
                        </div>
                        <Progress 
                                    value={(bodega / total) * 100} 
                          className="h-2"
                        />
                      </div>
                    </div>
                            )}
                  </div>
                        );
                      })
                    ) : (
                      <p className="text-sm text-muted-foreground text-center py-4">No hay datos de categorías</p>
                    )}
              </div>
            </CardContent>
          </Card>
            </>
          ) : null}
        </TabsContent>

        <TabsContent value="ubicaciones" className="space-y-6">
          {loading ? (
            <div className="text-center py-8 text-muted-foreground">Cargando ubicaciones...</div>
          ) : datos ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="shadow-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Warehouse className="h-5 w-5 text-primary" />
                  Productos en Exhibición
                </CardTitle>
                  <CardDescription>{datos.resumen.enExhibicion.cantidad} productos visibles para clientes</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                    {datos.porCategoria.filter(cat => parseInt(cat.exhibicion.toString()) > 0).map((item) => {
                      const total = parseInt(item.cantidad_total.toString()) || 1;
                      const exhibicion = parseInt(item.exhibicion.toString()) || 0;
                      return (
                    <div key={`exhibicion-${item.categoria}`} className="flex items-center justify-between p-3 bg-primary/5 rounded-lg">
                      <div>
                            <p className="font-medium">{item.categoria || "Sin categoría"}</p>
                            <p className="text-sm text-muted-foreground">{exhibicion} unidades</p>
                      </div>
                      <Badge className="bg-primary text-primary-foreground">
                            {Math.round((exhibicion / total) * 100)}%
                      </Badge>
                    </div>
                      );
                    })}
                    {datos.porCategoria.filter(cat => parseInt(cat.exhibicion.toString()) > 0).length === 0 && (
                      <p className="text-sm text-muted-foreground text-center py-4">No hay productos en exhibición</p>
                    )}
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Package className="h-5 w-5 text-success" />
                  Productos en Bodega
                </CardTitle>
                  <CardDescription>
                    {datos.porCategoria.reduce((sum, cat) => sum + parseInt(cat.bodega.toString()), 0)} productos almacenados
                  </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                    {datos.porCategoria.filter(cat => parseInt(cat.bodega.toString()) > 0).map((item) => {
                      const total = parseInt(item.cantidad_total.toString()) || 1;
                      const bodega = parseInt(item.bodega.toString()) || 0;
                      return (
                    <div key={`bodega-${item.categoria}`} className="flex items-center justify-between p-3 bg-success/5 rounded-lg">
                      <div>
                            <p className="font-medium">{item.categoria || "Sin categoría"}</p>
                            <p className="text-sm text-muted-foreground">{bodega} unidades</p>
                      </div>
                      <Badge className="bg-success text-success-foreground">
                            {Math.round((bodega / total) * 100)}%
                      </Badge>
                    </div>
                      );
                    })}
                    {datos.porCategoria.filter(cat => parseInt(cat.bodega.toString()) > 0).length === 0 && (
                      <p className="text-sm text-muted-foreground text-center py-4">No hay productos en bodega</p>
                    )}
                </div>
              </CardContent>
            </Card>
          </div>
          ) : null}
        </TabsContent>

        <TabsContent value="alertas" className="space-y-6">
          {loading ? (
            <div className="text-center py-8 text-muted-foreground">Cargando alertas...</div>
          ) : datos ? (
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-warning" />
                Alertas de Stock Bajo
              </CardTitle>
              <CardDescription>
                Productos que han alcanzado o están por debajo del stock mínimo
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                  {datos.alertasStock && datos.alertasStock.length > 0 ? (
                    datos.alertasStock.map((alerta, index) => (
                  <div key={index} className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                    <div className="flex items-center space-x-4">
                      <div className="w-10 h-10 bg-warning/10 rounded-lg flex items-center justify-center">
                        <TrendingDown className="h-5 w-5 text-warning" />
                      </div>
                      <div>
                        <h4 className="font-medium">{alerta.producto}</h4>
                            <p className="text-sm text-muted-foreground">{alerta.categoria || "Sin categoría"}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4">
                      <div className="text-right">
                        <p className="text-sm font-medium">Stock: {alerta.actual} / {alerta.minimo}</p>
                        <p className="text-xs text-muted-foreground">
                          Faltan {alerta.minimo - alerta.actual} unidades
                        </p>
                      </div>
                      {getCriticidadBadge(alerta.criticidad)}
                    </div>
                  </div>
                    ))
                  ) : (
                    <p className="text-sm text-muted-foreground text-center py-4">No hay alertas de stock</p>
                  )}
              </div>
            </CardContent>
          </Card>
          ) : null}
        </TabsContent>
      </Tabs>
    </div>
  )
}
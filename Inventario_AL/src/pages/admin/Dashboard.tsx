import { useEffect, useState } from "react"
import { StatsCards } from "@/components/dashboard/stats-cards"
import { SalesChart } from "@/components/dashboard/sales-chart"
import { InventoryOverview } from "@/components/dashboard/inventory-overview"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { AlertTriangle, TrendingUp, Package, Users } from "lucide-react"
import { obtenerEstadisticas, type EstadisticasDashboard } from "@/services/dashboard"
import { useStockNotifications } from "@/hooks/useStockNotifications"

export default function Dashboard() {
  const [estadisticas, setEstadisticas] = useState<EstadisticasDashboard | null>(null);
  const [loading, setLoading] = useState(true);

  // Activar notificaciones de stock bajo
  useStockNotifications();

  useEffect(() => {
    const cargarEstadisticas = async () => {
      try {
        setLoading(true);
        const data = await obtenerEstadisticas();
        setEstadisticas(data);
      } catch (error) {
        console.error("Error al cargar estadísticas:", error);
      } finally {
        setLoading(false);
      }
    };

    cargarEstadisticas();
    // Recargar cada 5 minutos
    const interval = setInterval(cargarEstadisticas, 300000);
    return () => clearInterval(interval);
  }, []);

  const cambioVentas = estadisticas?.ventasMes?.cambio
    ? parseFloat(estadisticas.ventasMes.cambio)
    : 0;

  return (
    <div className="flex-1 space-y-6 p-6 bg-gradient-dashboard min-h-screen">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">
            Visión general del inventario
          </p>
        </div>
        {cambioVentas > 0 && (
          <div className="flex items-center space-x-2">
            <Badge variant="outline" className="bg-success-light text-success border-success">
              <TrendingUp className="w-3 h-3 mr-1" />
              {cambioVentas > 0 ? '+' : ''}{cambioVentas.toFixed(1)}% este mes
            </Badge>
          </div>
        )}
      </div>

      {loading ? (
        <div className="text-center py-8 text-muted-foreground">Cargando estadísticas...</div>
      ) : (
        <>
          {/* Tarjetas de estadisticas */}
          <StatsCards
            totalProductos={estadisticas?.totalProductos || 0}
            ventasMes={estadisticas?.ventasMes}
            stockBajo={estadisticas?.stockBajo || 0}
            valorInventario={estadisticas?.inventarioPorCategoria?.reduce((sum, cat) => sum + (parseFloat(cat.valor_total.toString()) || 0), 0) || 0}
          />

          {/* Graficos */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <SalesChart ventasPorMes={estadisticas?.ventasPorMes} />
            <InventoryOverview
              inventarioPorUbicacion={estadisticas?.inventarioPorUbicacion}
              inventarioPorCategoria={estadisticas?.inventarioPorCategoria}
            />
          </div>

          {/* Tarjetas de informacion Adicional*/}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="shadow-card">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Productos Más Vendidos</CardTitle>
                <Package className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {estadisticas?.productosVendidos && estadisticas.productosVendidos.length > 0 ? (
                    estadisticas.productosVendidos.map((producto, index) => (
                      <div key={index} className="flex items-center justify-between">
                        <div className="space-y-1">
                          <p className="text-sm font-medium">{producto.nombre}</p>
                          <p className="text-xs text-muted-foreground">
                            {parseInt(producto.cantidad_vendida.toString())} unidades vendidas
                          </p>
                        </div>
                        <Badge className="bg-success text-success-foreground">
                          ${parseFloat(producto.precio_promedio.toString()).toFixed(2)}
                        </Badge>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-muted-foreground">No hay datos de ventas</p>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-card">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Alertas de Stock</CardTitle>
                <AlertTriangle className="h-4 w-4 text-warning" />
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {estadisticas?.alertasStock && estadisticas.alertasStock.length > 0 ? (
                    estadisticas.alertasStock.map((alerta, index) => {
                      const criticidad = alerta.cantidad_disponible <= (alerta.stock_minimo * 0.5)
                        ? "Crítico"
                        : "Bajo";
                      return (
                        <div key={index} className="flex items-center justify-between">
                          <div className="space-y-1">
                            <p className="text-sm font-medium">{alerta.nombre}</p>
                            <p className="text-xs text-muted-foreground">
                              Solo {alerta.cantidad_disponible} unidades restantes
                            </p>
                          </div>
                          <Badge variant={criticidad === "Crítico" ? "destructive" : "outline"} className={criticidad === "Bajo" ? "bg-warning text-warning-foreground" : ""}>
                            {criticidad}
                          </Badge>
                        </div>
                      );
                    })
                  ) : (
                    <p className="text-sm text-muted-foreground">No hay alertas de stock</p>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-card">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Actividad Reciente</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {estadisticas?.actividadReciente && estadisticas.actividadReciente.length > 0 ? (
                    estadisticas.actividadReciente.map((actividad, index) => {
                      const color = actividad.tipo === "venta" ? "bg-success" : "bg-primary";
                      const fecha = new Date(actividad.fecha);
                      const ahora = new Date();
                      const diffMs = ahora.getTime() - fecha.getTime();
                      const diffMins = Math.floor(diffMs / 60000);
                      const diffHours = Math.floor(diffMs / 3600000);
                      const tiempo = diffMins < 60
                        ? `Hace ${diffMins} min`
                        : `Hace ${diffHours} hora${diffHours > 1 ? "s" : ""}`;

                      return (
                        <div key={index} className="flex items-start space-x-2">
                          <div className={`w-2 h-2 ${color} rounded-full mt-2`} />
                          <div className="space-y-1">
                            <p className="text-sm">{actividad.descripcion}</p>
                            <p className="text-xs text-muted-foreground">{tiempo}</p>
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <p className="text-sm text-muted-foreground">No hay actividad reciente</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  )
}
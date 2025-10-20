import { StatsCards } from "@/components/dashboard/stats-cards"
import { SalesChart } from "@/components/dashboard/sales-chart"
import { InventoryOverview } from "@/components/dashboard/inventory-overview"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { AlertTriangle, TrendingUp, Package, Users } from "lucide-react"

export default function Dashboard() {
  return (
    <div className="flex-1 space-y-6 p-6 bg-gradient-dashboard min-h-screen">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">
            Visión general de tu inventario de electrodomésticos
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant="outline" className="bg-success-light text-success border-success">
            <TrendingUp className="w-3 h-3 mr-1" />
            +23% este mes
          </Badge>
        </div>
      </div>

      {/* Stats Cards */}
      <StatsCards />

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SalesChart />
        <InventoryOverview />
      </div>

      {/* Additional Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="shadow-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Productos Más Vendidos</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <p className="text-sm font-medium">Refrigerador Samsung RF28</p>
                  <p className="text-xs text-muted-foreground">89 unidades vendidas</p>
                </div>
                <Badge className="bg-success text-success-foreground">$1,299</Badge>
              </div>
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <p className="text-sm font-medium">Lavadora LG WT7300CW</p>
                  <p className="text-xs text-muted-foreground">67 unidades vendidas</p>
                </div>
                <Badge className="bg-success text-success-foreground">$899</Badge>
              </div>
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <p className="text-sm font-medium">Microondas Panasonic NN-SN67K</p>
                  <p className="text-xs text-muted-foreground">45 unidades vendidas</p>
                </div>
                <Badge className="bg-success text-success-foreground">$199</Badge>
              </div>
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
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <p className="text-sm font-medium">Aires Acondicionados Daikin</p>
                  <p className="text-xs text-muted-foreground">Solo 3 unidades restantes</p>
                </div>
                <Badge variant="destructive">Crítico</Badge>
              </div>
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <p className="text-sm font-medium">Aspiradoras Dyson V15</p>
                  <p className="text-xs text-muted-foreground">8 unidades restantes</p>
                </div>
                <Badge className="bg-warning text-warning-foreground">Bajo</Badge>
              </div>
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <p className="text-sm font-medium">Hornos Microondas Sharp</p>
                  <p className="text-xs text-muted-foreground">12 unidades restantes</p>
                </div>
                <Badge className="bg-warning text-warning-foreground">Bajo</Badge>
              </div>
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
              <div className="flex items-start space-x-2">
                <div className="w-2 h-2 bg-success rounded-full mt-2" />
                <div className="space-y-1">
                  <p className="text-sm">Nueva venta registrada</p>
                  <p className="text-xs text-muted-foreground">Refrigerador vendido - Hace 2 min</p>
                </div>
              </div>
              <div className="flex items-start space-x-2">
                <div className="w-2 h-2 bg-primary rounded-full mt-2" />
                <div className="space-y-1">
                  <p className="text-sm">Producto agregado</p>
                  <p className="text-xs text-muted-foreground">Nuevo lote de televisores - Hace 15 min</p>
                </div>
              </div>
              <div className="flex items-start space-x-2">
                <div className="w-2 h-2 bg-warning rounded-full mt-2" />
                <div className="space-y-1">
                  <p className="text-sm">Stock bajo detectado</p>
                  <p className="text-xs text-muted-foreground">Aires acondicionados - Hace 1 hora</p>
                </div>
              </div>
            </div>  
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
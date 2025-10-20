import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Progress } from "@/components/ui/progress"
import { Button } from "@/components/ui/button"
import { Download, FileText, AlertTriangle, Package, Warehouse, TrendingDown } from "lucide-react"

export default function Inventario() {
  const inventarioData = [
    {
      categoria: "Refrigeradores",
      exhibicion: 145,
      bodega: 100,
      total: 245,
      valorTotal: 317850,
      stockBajo: 8
    },
    {
      categoria: "Lavadoras", 
      exhibicion: 118,
      bodega: 80,
      total: 198,
      valorTotal: 178020,
      stockBajo: 5
    },
    {
      categoria: "Microondas",
      exhibicion: 97,
      bodega: 70,
      total: 167,
      valorTotal: 33383,
      stockBajo: 12
    },
    {
      categoria: "Aires Acondicionados",
      exhibicion: 83,
      bodega: 60,
      total: 143,
      valorTotal: 92857,
      stockBajo: 15
    },
    {
      categoria: "Televisores",
      exhibicion: 134,
      bodega: 100,
      total: 234,
      valorTotal: 233766,
      stockBajo: 3
    }
  ]

  const alertasStock = [
    { producto: "Aires Acond. Daikin FTXS09LVJU", actual: 3, minimo: 8, categoria: "Aires Acondicionados", criticidad: "alta" },
    { producto: "Microondas Sharp R-21LCF", actual: 5, minimo: 12, categoria: "Microondas", criticidad: "alta" },
    { producto: "Refrigerador Whirlpool WRS325SDHZ", actual: 7, minimo: 15, categoria: "Refrigeradores", criticidad: "media" },
    { producto: "Lavadora GE GTW465ASNWW", actual: 9, minimo: 18, categoria: "Lavadoras", criticidad: "media" },
    { producto: "TV Samsung UN50TU7000", actual: 12, minimo: 20, categoria: "Televisores", criticidad: "baja" },
  ]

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
          <Button variant="outline">
            <FileText className="w-4 h-4 mr-2" />
            Generar Reporte
          </Button>
          <Button className="bg-gradient-primary">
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
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card className="shadow-card">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Productos Total</CardTitle>
                <Package className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">987</div>
                <p className="text-xs text-muted-foreground">En todas las ubicaciones</p>
              </CardContent>
            </Card>
            <Card className="shadow-card">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Valor Total</CardTitle>
                <div className="text-success">$</div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">$855,876</div>
                <p className="text-xs text-muted-foreground">Valor del inventario</p>
              </CardContent>
            </Card>
            <Card className="shadow-card">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">En Exhibición</CardTitle>
                <Warehouse className="h-4 w-4 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">577</div>
                <p className="text-xs text-muted-foreground">58% del inventario</p>
              </CardContent>
            </Card>
            <Card className="shadow-card">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Stock Bajo</CardTitle>
                <AlertTriangle className="h-4 w-4 text-warning" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-warning">43</div>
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
                {inventarioData.map((item) => (
                  <div key={item.categoria} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <h4 className="font-medium">{item.categoria}</h4>
                        <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                          <span>Total: {item.total} unidades</span>
                          <span>Valor: ${item.valorTotal.toLocaleString()}</span>
                          {item.stockBajo > 0 && (
                            <Badge variant="destructive" className="text-xs">
                              {item.stockBajo} bajo stock
                            </Badge>
                          )}
                        </div>
                      </div>
                      <div className="text-right space-y-1">
                        <div className="flex items-center space-x-2 text-sm">
                          <span className="text-primary">Exhibición: {item.exhibicion}</span>
                          <span className="text-success">Bodega: {item.bodega}</span>
                        </div>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span>Exhibición</span>
                          <span>{Math.round((item.exhibicion / item.total) * 100)}%</span>
                        </div>
                        <Progress 
                          value={(item.exhibicion / item.total) * 100} 
                          className="h-2"
                        />
                      </div>
                      <div className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span>Bodega</span>
                          <span>{Math.round((item.bodega / item.total) * 100)}%</span>
                        </div>
                        <Progress 
                          value={(item.bodega / item.total) * 100} 
                          className="h-2"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="ubicaciones" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="shadow-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Warehouse className="h-5 w-5 text-primary" />
                  Productos en Exhibición
                </CardTitle>
                <CardDescription>577 productos visibles para clientes</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {inventarioData.map((item) => (
                    <div key={`exhibicion-${item.categoria}`} className="flex items-center justify-between p-3 bg-primary/5 rounded-lg">
                      <div>
                        <p className="font-medium">{item.categoria}</p>
                        <p className="text-sm text-muted-foreground">{item.exhibicion} unidades</p>
                      </div>
                      <Badge className="bg-primary text-primary-foreground">
                        {Math.round((item.exhibicion / item.total) * 100)}%
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Package className="h-5 w-5 text-success" />
                  Productos en Bodega
                </CardTitle>
                <CardDescription>410 productos almacenados</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {inventarioData.map((item) => (
                    <div key={`bodega-${item.categoria}`} className="flex items-center justify-between p-3 bg-success/5 rounded-lg">
                      <div>
                        <p className="font-medium">{item.categoria}</p>
                        <p className="text-sm text-muted-foreground">{item.bodega} unidades</p>
                      </div>
                      <Badge className="bg-success text-success-foreground">
                        {Math.round((item.bodega / item.total) * 100)}%
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="alertas" className="space-y-6">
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
                {alertasStock.map((alerta, index) => (
                  <div key={index} className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                    <div className="flex items-center space-x-4">
                      <div className="w-10 h-10 bg-warning/10 rounded-lg flex items-center justify-center">
                        <TrendingDown className="h-5 w-5 text-warning" />
                      </div>
                      <div>
                        <h4 className="font-medium">{alerta.producto}</h4>
                        <p className="text-sm text-muted-foreground">{alerta.categoria}</p>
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
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
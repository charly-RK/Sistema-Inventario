import { ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

interface InventoryOverviewProps {
  inventarioPorUbicacion?: Array<{
    ubicacion: string;
    total: number;
    cantidad_total: number;
  }>;
  inventarioPorCategoria?: Array<{
    categoria: string;
    total_productos: number;
    cantidad_total: number;
    valor_total: number;
  }>;
}

export function InventoryOverview({ inventarioPorUbicacion = [], inventarioPorCategoria = [] }: InventoryOverviewProps) {
  // Calcular datos para el gráfico de estado
  const totalEnExhibicion = inventarioPorUbicacion
    .filter(u => u.ubicacion?.toLowerCase().includes('exhibición') || u.ubicacion?.toLowerCase().includes('exhibicion'))
    .reduce((sum, u) => sum + parseInt(u.cantidad_total.toString()), 0);

  const totalEnBodega = inventarioPorUbicacion
    .filter(u => u.ubicacion?.toLowerCase().includes('bodega'))
    .reduce((sum, u) => sum + parseInt(u.cantidad_total.toString()), 0);

  const inventoryData = [
    { name: "En exhibición", value: totalEnExhibicion, color: "hsl(var(--primary))" },
    { name: "En bodega", value: totalEnBodega, color: "hsl(var(--success))" },
  ];

  // Preparar datos por categoría
  const categoryData = inventarioPorCategoria.map(cat => ({
    category: cat.categoria || "Sin categoría",
    total: parseInt(cat.cantidad_total.toString()) || 0,
    exhibicion: Math.round((parseInt(cat.cantidad_total.toString()) || 0) * 0.6), // Aproximación
    bodega: Math.round((parseInt(cat.cantidad_total.toString()) || 0) * 0.4) // Aproximación
  }));

  if (inventoryData.length === 0 || inventoryData.every(d => d.value === 0)) {
    inventoryData.push({ name: "Sin datos", value: 1, color: "hsl(var(--muted))" });
  }

  if (categoryData.length === 0) {
    categoryData.push({ category: "Sin datos", total: 0, exhibicion: 0, bodega: 0 });
  }

  return (
    <Card className="shadow-card">
      <CardHeader>
        <CardTitle>Resumen de Inventario</CardTitle>
        <CardDescription>
          Estado actual del inventario por ubicación y categoría
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="status" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="status">Por Estado</TabsTrigger>
            <TabsTrigger value="category">Por Categoría</TabsTrigger>
            <TabsTrigger value="value">Por Valor</TabsTrigger>
          </TabsList>

          <TabsContent value="status" className="space-y-4">
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={inventoryData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value, percent }) =>
                      `${name}: ${value} (${(percent * 100).toFixed(0)}%)`
                    }
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {inventoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: number) => [value, "Productos"]}
                    contentStyle={{
                      backgroundColor: "hsl(var(--background))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "var(--radius)",
                      color: "hsl(var(--foreground))"
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </TabsContent>

          <TabsContent value="category" className="space-y-4">
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis
                    dataKey="category"
                    stroke="hsl(var(--muted-foreground))"
                    tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
                    angle={-45}
                    textAnchor="end"
                    height={80}
                  />
                  <YAxis
                    stroke="hsl(var(--muted-foreground))"
                    tick={{ fill: "hsl(var(--muted-foreground))" }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--background))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "var(--radius)",
                      color: "hsl(var(--foreground))"
                    }}
                  />
                  <Bar dataKey="exhibicion" stackId="a" fill="hsl(var(--primary))" name="En exhibición" />
                  <Bar dataKey="bodega" stackId="a" fill="hsl(var(--success))" name="En bodega" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </TabsContent>

          <TabsContent value="value" className="space-y-4">
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={inventarioPorCategoria} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis
                    dataKey="categoria"
                    stroke="hsl(var(--muted-foreground))"
                    tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
                    angle={-45}
                    textAnchor="end"
                    height={80}
                  />
                  <YAxis
                    stroke="hsl(var(--muted-foreground))"
                    tick={{ fill: "hsl(var(--muted-foreground))" }}
                    tickFormatter={(value) => `$${value}`}
                  />
                  <Tooltip
                    formatter={(value: number) => [`$${value.toLocaleString()}`, "Valor Total"]}
                    contentStyle={{
                      backgroundColor: "hsl(var(--background))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "var(--radius)",
                      color: "hsl(var(--foreground))"
                    }}
                  />
                  <Bar dataKey="valor_total" fill="hsl(var(--primary))" name="Valor Total" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}
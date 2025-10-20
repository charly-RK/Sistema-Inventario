import { ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

const inventoryData = [
  { name: "En exhibición", value: 782, color: "hsl(var(--primary))" },
  { name: "En bodega", value: 502, color: "hsl(var(--success))" },
  { name: "Stock bajo", value: 23, color: "hsl(var(--warning))" },
  { name: "Agotado", value: 7, color: "hsl(var(--destructive))" },
]

const categoryData = [
  { category: "Refrigeradores", total: 245, exhibicion: 145, bodega: 100 },
  { category: "Lavadoras", total: 198, exhibicion: 118, bodega: 80 },
  { category: "Microondas", total: 167, exhibicion: 97, bodega: 70 },
  { category: "Aires Acond.", total: 143, exhibicion: 83, bodega: 60 },
  { category: "Televisores", total: 234, exhibicion: 134, bodega: 100 },
  { category: "Aspiradoras", total: 89, exhibicion: 54, bodega: 35 },
]

export function InventoryOverview() {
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
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="status">Por Estado</TabsTrigger>
            <TabsTrigger value="category">Por Categoría</TabsTrigger>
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
        </Tabs>
      </CardContent>
    </Card>
  )
}
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from "recharts"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

const salesData = [
  { month: "Ene", ventas: 45000, pedidos: 120 },
  { month: "Feb", ventas: 52000, pedidos: 135 },
  { month: "Mar", ventas: 48000, pedidos: 125 },
  { month: "Abr", ventas: 67000, pedidos: 170 },
  { month: "May", ventas: 73000, pedidos: 185 },
  { month: "Jun", ventas: 89000, pedidos: 210 },
  { month: "Jul", ventas: 94000, pedidos: 225 },
  { month: "Ago", ventas: 87000, pedidos: 205 },
  { month: "Sep", ventas: 92000, pedidos: 215 },
  { month: "Oct", ventas: 78000, pedidos: 190 },
  { month: "Nov", ventas: 85000, pedidos: 200 },
  { month: "Dic", ventas: 95000, pedidos: 230 },
]

export function SalesChart() {
  return (
    <Card className="shadow-card">
      <CardHeader>
        <CardTitle>Tendencia de Ventas</CardTitle>
        <CardDescription>
          Ventas y pedidos mensuales durante el último año
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={salesData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis 
                dataKey="month" 
                stroke="hsl(var(--muted-foreground))"
                tick={{ fill: "hsl(var(--muted-foreground))" }}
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
                formatter={(value: number, name: string) => [
                  name === "ventas" ? `$${value.toLocaleString()}` : value,
                  name === "ventas" ? "Ventas" : "Pedidos"
                ]}
              />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="ventas" 
                stroke="hsl(var(--primary))" 
                strokeWidth={3}
                dot={{ fill: "hsl(var(--primary))", strokeWidth: 2, r: 4 }}
                name="Ventas ($)"
              />
              <Line 
                type="monotone" 
                dataKey="pedidos" 
                stroke="hsl(var(--success))" 
                strokeWidth={3}
                dot={{ fill: "hsl(var(--success))", strokeWidth: 2, r: 4 }}
                name="Pedidos"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}
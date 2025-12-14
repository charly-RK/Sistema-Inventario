import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from "recharts"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

interface SalesChartProps {
  ventasPorMes?: Array<{
    mes: string;
    mes_num: string;
    pedidos: number;
    ventas: number;
  }>;
}

export function SalesChart({ ventasPorMes = [] }: SalesChartProps) {
  const salesData = ventasPorMes.map(item => ({
    month: item.mes,
    ventas: parseFloat(item.ventas.toString()) || 0,
    pedidos: parseInt(item.pedidos.toString()) || 0
  }));

  // Si no hay datos, mostrar datos vacíos
  if (salesData.length === 0) {
    salesData.push({ month: "Sin datos", ventas: 0, pedidos: 0 });
  }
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
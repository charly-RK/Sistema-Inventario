import { TrendingUp, TrendingDown, Package, AlertTriangle, DollarSign, ShoppingCart } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

interface StatsCardProps {
  title: string
  value: string | number
  change: string
  changeType: "positive" | "negative" | "neutral"
  icon: React.ReactNode
  description?: string
}

function StatsCard({ title, value, change, changeType, icon, description }: StatsCardProps) {
  const changeColor = {
    positive: "text-success",
    negative: "text-destructive",
    neutral: "text-muted-foreground"
  }[changeType]

  const TrendIcon = changeType === "positive" ? TrendingUp : TrendingDown

  return (
    <Card className="shadow-card hover:shadow-elevated transition-shadow">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        <div className="h-4 w-4 text-muted-foreground">
          {icon}
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        <div className={`flex items-center text-xs ${changeColor}`}>
          {changeType !== "neutral" && <TrendIcon className="h-3 w-3 mr-1" />}
          {change}
        </div>
        {description && (
          <p className="text-xs text-muted-foreground mt-1">{description}</p>
        )}
      </CardContent>
    </Card>
  )
}

interface StatsCardsProps {
  totalProductos?: number;
  ventasMes?: {
    total: number;
    transacciones: number;
    cambio: string;
  };
  stockBajo?: number;
  valorInventario?: number;
}

export function StatsCards({ totalProductos = 0, ventasMes, stockBajo = 0, valorInventario = 0 }: StatsCardsProps) {
  const cambioVentas = ventasMes?.cambio ? parseFloat(ventasMes.cambio) : 0;
  const cambioType = cambioVentas > 0 ? "positive" : cambioVentas < 0 ? "negative" : "neutral";
  const cambioText = cambioVentas !== 0
    ? `${cambioVentas > 0 ? '+' : ''}${cambioVentas.toFixed(1)}% vs mes anterior`
    : "Sin cambios";

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <StatsCard
        title="Productos Total"
        value={totalProductos.toLocaleString()}
        change="Total en inventario"
        changeType="neutral"
        icon={<Package className="h-4 w-4" />}
        description="En exhibición y bodega"
      />
      <StatsCard
        title="Ventas del Mes"
        value={`$${ventasMes?.total.toLocaleString("es-ES", { minimumFractionDigits: 2 }) || "0"}`}
        change={cambioText}
        changeType={cambioType}
        icon={<DollarSign className="h-4 w-4" />}
        description={`${ventasMes?.transacciones || 0} transacciones`}
      />
      <StatsCard
        title="Valor del Inventario"
        value={`$${valorInventario.toLocaleString("es-ES", { minimumFractionDigits: 2 })}`}
        change="Costo total estimado"
        changeType="positive"
        icon={<TrendingUp className="h-4 w-4" />}
        description="Valor actual de productos"
      />
      <StatsCard
        title="Stock Bajo"
        value={stockBajo}
        change={`${stockBajo > 0 ? stockBajo + " productos" : "Sin alertas"}`}
        changeType={stockBajo > 0 ? "negative" : "neutral"}
        icon={<AlertTriangle className="h-4 w-4" />}
        description="Requiere reabastecimiento"
      />
    </div>
  )
}
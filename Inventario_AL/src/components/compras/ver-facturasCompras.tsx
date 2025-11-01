import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

// Interfaces
interface Producto {
  id_producto: number;
  nombre: string;
  marca: string;
  modelo: string;
}

interface DetalleCompra {
  id_detalle_compra?: number;
  cantidad: number;
  precio_unitario: number | string;
  subtotal?: number | string;
  producto?: Producto;
}

interface Proveedor {
  id_proveedor: number;
  nombre: string;
  ruc: string;
}

interface FacturaCompra {
  id_factura_compra: number;
  fecha: string;
  total: number;
  estado: string;
  proveedor?: Proveedor;
  detalles?: DetalleCompra[];
}

interface VerDetallesProps {
  factura: FacturaCompra | null;
  open: boolean;
  onClose: (open: boolean) => void;
}

const VerDetalles: React.FC<VerDetallesProps> = ({ factura, open, onClose }) => {
  if (!factura) return null;

  const getEstadoBadge = (estado: string) => {
    switch (estado) {
      case "pagada":
        return (
          <Badge
            style={{
              color: "hsl(var(--success-foreground))",
              backgroundColor: "hsl(var(--success))",
              borderColor: "hsl(var(--success))",
            }}
          >
            Pagada
          </Badge>
        );
      case "pendiente":
        return (
          <Badge
            style={{
              color: "hsl(var(--warning-foreground))",
              backgroundColor: "hsl(var(--warning))",
              borderColor: "hsl(var(--warning))",
            }}
          >
            Pendiente
          </Badge>
        );
      default:
        return (
          <Badge
            style={{
              color: "hsl(var(--muted-foreground))",
              backgroundColor: "hsl(var(--muted))",
              borderColor: "hsl(var(--border))",
            }}
          >
            {estado}
          </Badge>
        );
    }
  };

  const formatFecha = (fecha: string) =>
    new Date(fecha).toLocaleDateString("es-ES", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] w-full overflow-y-auto">
        <DialogHeader>
          <DialogTitle style={{ color: "hsl(var(--foreground))" }}>
            Detalles de Factura #{factura.id_factura_compra}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Información de la Factura */}
          <Card
            className="border"
            style={{ borderColor: "hsl(var(--border))", backgroundColor: "hsl(var(--card))", color: "hsl(var(--card-foreground))" }}
          >
            <CardContent className="p-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div>
                  <p style={{ color: "hsl(var(--foreground))" }} className="font-semibold">Proveedor</p>
                  <p style={{ color: "hsl(var(--muted-foreground))" }}>{factura.proveedor?.nombre}</p>
                  <p style={{ color: "hsl(var(--muted-foreground))" }}>RUC: {factura.proveedor?.ruc}</p>
                </div>
                <div>
                  <p style={{ color: "hsl(var(--foreground))" }} className="font-semibold">Fecha de Compra</p>
                  <p style={{ color: "hsl(var(--muted-foreground))" }}>{formatFecha(factura.fecha)}</p>
                </div>
                <div>
                  <p style={{ color: "hsl(var(--foreground))" }} className="font-semibold">Estado</p>
                  {getEstadoBadge(factura.estado)}
                </div>
                <div>
                  <p style={{ color: "hsl(var(--foreground))" }} className="font-semibold">Total</p>
                  <p style={{ color: "hsl(var(--success))" }} className="text-2xl font-bold">
                    ${Number(factura.total).toLocaleString()}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Detalles de Productos */}
          <Card className="border" style={{ borderColor: "hsl(var(--border))", backgroundColor: "hsl(var(--card))", color: "hsl(var(--card-foreground))" }}>
            <CardHeader>
              <CardTitle style={{ color: "hsl(var(--foreground))" }}>Productos Comprados</CardTitle>
            </CardHeader>
            <CardContent className="overflow-x-auto">
              <div className="w-full min-w-[500px] sm:min-w-full">
                <Table className="w-full table-auto">
                  <TableHeader>
                    <TableRow>
                      <TableHead style={{ color: "hsl(var(--muted-foreground))" }}>Producto</TableHead>
                      <TableHead style={{ color: "hsl(var(--muted-foreground))" }}>Cantidad</TableHead>
                      <TableHead style={{ color: "hsl(var(--muted-foreground))" }}>Precio Unitario</TableHead>
                      <TableHead style={{ color: "hsl(var(--muted-foreground))" }}>Subtotal</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {factura.detalles?.map((detalle) => {
                      const precioUnitario = Number(detalle.precio_unitario) || 0;
                      const subtotal =
                        detalle.subtotal !== undefined
                          ? Number(detalle.subtotal)
                          : precioUnitario * Number(detalle.cantidad);

                      return (
                        <TableRow
                          key={detalle.id_detalle_compra || detalle.producto?.id_producto}
                        >
                          <TableCell>
                            <div>
                              <div style={{ color: "hsl(var(--foreground))" }} className="font-medium">{detalle.producto?.nombre}</div>
                              <div style={{ color: "hsl(var(--muted-foreground))" }} className="text-sm">
                                {detalle.producto?.marca} - {detalle.producto?.modelo}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell style={{ color: "hsl(var(--foreground))" }}>{detalle.cantidad}</TableCell>
                          <TableCell style={{ color: "hsl(var(--foreground))" }}>${precioUnitario.toFixed(2)}</TableCell>
                          <TableCell style={{ color: "hsl(var(--foreground))" }} className="font-semibold">${subtotal.toFixed(2)}</TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default VerDetalles;

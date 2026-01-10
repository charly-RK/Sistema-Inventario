import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Download, Printer, Barcode } from "lucide-react";
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { actualizarCompra, devolverCompra } from "@/services/compras";
import { getUsuarioActual } from "@/services/auth";
import { useToast } from "@/hooks/use-toast";
import { Edit, RefreshCw, Save, X } from "lucide-react";

// Interfaces
interface Producto {
  id_producto: number;
  nombre: string;
  marca: string;
  modelo: string;
  descripcion?: string;
  foto_url?: string;
}

interface DetalleCompra {
  id_detalle_compra?: number;
  id_producto: number;
  cantidad: number;
  precio_unitario: number | string;
  subtotal?: number | string;
  producto?: Producto;
  producto_nombre?: string;
  producto_marca?: string;
  producto_modelo?: string;
  codigo_proveedor?: string; // Nuevo campo agregado
}

interface Proveedor {
  id_proveedor: number;
  nombre: string;
  ruc: string;
  telefono?: string;
  correo?: string;
  direccion?: string;
}

interface FacturaCompra {
  id_factura_compra: number;
  fecha: string;
  total: number;
  estado: string;
  numero_factura?: string;
  fecha_emision?: string;
  fecha_vencimiento?: string;
  proveedor?: Proveedor;
  detalles?: DetalleCompra[];
  proveedor_nombre?: string;
  proveedor_ruc?: string;
  proveedor_direccion?: string;
  proveedor_telefono?: string;
  proveedor_correo?: string;
  observaciones?: string;
}

interface VerDetallesProps {
  factura: FacturaCompra | null;
  open: boolean;
  onClose: (open: boolean) => void;
}

const VerDetalles: React.FC<VerDetallesProps> = ({ factura, open, onClose }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [isReturning, setIsReturning] = useState(false);
  const [editData, setEditData] = useState<any>({});
  const [returnData, setReturnData] = useState<any[]>([]);
  const [returnReason, setReturnReason] = useState("");

  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  if (!factura) return null;

  // Initialize edit data when opening
  useEffect(() => {
    if (factura) {
      setEditData({
        numero_factura: factura.numero_factura,
        fecha_emision: factura.fecha_emision,
        observaciones: factura.observaciones
      });
      // Initialize return data with 0 quantity
      if (factura.detalles) {
        setReturnData(factura.detalles.map(d => ({
          id_producto: d.id_producto,
          cantidad: 0,
          max_cantidad: d.cantidad,
          nombre: obtenerNombreProducto(d)
        })));
      }
    }
  }, [factura]);

  const handleUpdate = async () => {
    if (!editData.numero_factura) {
      toast({ title: "Error", description: "El número de factura es requerido", variant: "destructive" });
      return;
    }
    if (!editData.fecha_emision) {
      toast({ title: "Error", description: "La fecha de emisión es requerida", variant: "destructive" });
      return;
    }

    try {
      setLoading(true);
      if (factura) {
        await actualizarCompra(factura.id_factura_compra, editData);
        toast({
          title: "Compra actualizada",
          description: "La compra se ha actualizado correctamente.",
        });
        setIsEditing(false);
        onClose(false); // Close to refresh parent
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleReturn = async () => {
    try {
      const itemsToReturn = returnData.filter(i => i.cantidad > 0);
      if (itemsToReturn.length === 0) {
        toast({
          title: "Error",
          description: "Debe seleccionar al menos un producto para devolver",
          variant: "destructive",
        });
        return;
      }
      if (!returnReason) {
        toast({
          title: "Error",
          description: "Debe especificar un motivo",
          variant: "destructive",
        });
        return;
      }

      setLoading(true);
      // Assuming current user ID is available or passed. For now using a placeholder or from context if available.
      // In a real app, you'd get this from auth context.
      const usuario = getUsuarioActual();
      const idUsuario = usuario ? usuario.id_usuario : 1;

      if (factura) {
        await devolverCompra(factura.id_factura_compra, itemsToReturn, returnReason, idUsuario);
        toast({
          title: "Devolución procesada",
          description: "La devolución se ha procesado correctamente.",
        });
        setIsReturning(false);
        onClose(false);
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // Función para obtener el nombre del producto de manera segura
  const obtenerNombreProducto = (detalle: DetalleCompra): string => {
    if (detalle.producto?.nombre) return detalle.producto.nombre;
    if (detalle.producto_nombre) return detalle.producto_nombre;
    return "Producto no disponible";
  };

  // Función para obtener la marca del producto de manera segura
  const obtenerMarcaProducto = (detalle: DetalleCompra): string => {
    if (detalle.producto?.marca) return detalle.producto.marca;
    if (detalle.producto_marca) return detalle.producto_marca;
    return "Marca no disponible";
  };

  // Función para obtener el modelo del producto de manera segura
  const obtenerModeloProducto = (detalle: DetalleCompra): string => {
    if (detalle.producto?.modelo) return detalle.producto.modelo;
    if (detalle.producto_modelo) return detalle.producto_modelo;
    return "Modelo no disponible";
  };

  // Función para obtener el código del proveedor de manera segura
  const obtenerCodigoProveedor = (detalle: DetalleCompra): string => {
    return detalle.codigo_proveedor || "No asignado";
  };

  // Función para obtener el nombre del proveedor de manera segura
  const obtenerNombreProveedor = (): string => {
    if (factura?.proveedor?.nombre) return factura.proveedor.nombre;
    if (factura?.proveedor_nombre) return factura.proveedor_nombre;
    return "Proveedor no disponible";
  };

  // Función para obtener el RUC del proveedor de manera segura
  const obtenerRUCProveedor = (): string => {
    if (factura?.proveedor?.ruc) return factura.proveedor.ruc;
    if (factura?.proveedor_ruc) return factura.proveedor_ruc;
    return "RUC no disponible";
  };

  const obtenerDireccionProveedor = (): string => {
    if (factura?.proveedor?.direccion) return factura.proveedor.direccion;
    if (factura?.proveedor_direccion) return factura.proveedor_direccion;
    return "Dirección no registrada";
  };

  const obtenerTelefonoProveedor = (): string => {
    if (factura?.proveedor?.telefono) return factura.proveedor.telefono;
    if (factura?.proveedor_telefono) return factura.proveedor_telefono;
    return "N/A";
  };

  const obtenerCorreoProveedor = (): string => {
    if (factura?.proveedor?.correo) return factura.proveedor.correo;
    if (factura?.proveedor_correo) return factura.proveedor_correo;
    return "N/A";
  };

  const getEstadoBadge = (estado: string) => {
    switch (estado) {
      case "pagada":
        return (
          <Badge className="bg-green-100 text-green-800 border-green-200">
            Pagada
          </Badge>
        );
      case "pendiente":
        return (
          <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200">
            Pendiente
          </Badge>
        );
      default:
        return (
          <Badge className="bg-gray-100 text-gray-800 border-gray-200">
            {estado}
          </Badge>
        );
    }
  };

  const formatFecha = (fecha: string) => {
    try {
      return new Date(fecha).toLocaleDateString("es-ES", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return "Fecha no disponible";
    }
  };

  const handleDownloadPDF = () => {
    const doc = new jsPDF();

    // --- ESTILO SRI (Factura de Compra) ---
    // En una factura de compra, el EMISOR es el PROVEEDOR y el CLIENTE somos NOSOTROS (Almacenes Henry)

    // 1. Bloque Izquierdo (Emisor - Proveedor)
    // Logo Placeholder (Gris para proveedor externo)
    doc.setFillColor(75, 85, 99); // gray-600
    doc.rect(15, 15, 80, 30, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(16);
    doc.setFont("helvetica", "bold");
    doc.text("PROVEEDOR", 55, 33, { align: "center" });

    // Info Emisor (Proveedor)
    doc.setDrawColor(0);
    doc.setLineWidth(0.1);
    doc.roundedRect(10, 50, 90, 50, 2, 2); // Caja Emisor

    doc.setTextColor(0, 0, 0);
    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    doc.text(obtenerNombreProveedor().substring(0, 35), 15, 58); // Truncar si es muy largo

    doc.setFontSize(8);
    doc.setFont("helvetica", "normal");
    doc.text(`Dirección: ${obtenerDireccionProveedor()}`, 15, 65, { maxWidth: 80 });
    doc.text(`Teléfono: ${obtenerTelefonoProveedor()}`, 15, 75);
    doc.text(`Email: ${obtenerCorreoProveedor()}`, 15, 80);
    doc.text("OBLIGADO A LLEVAR CONTABILIDAD: NO", 15, 90);

    // 2. Bloque Derecho (Factura Info)
    doc.roundedRect(105, 15, 95, 85, 2, 2); // Caja Factura Info

    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.text(`R.U.C.: ${obtenerRUCProveedor()}`, 110, 25);

    doc.setFillColor(200, 0, 0); // Rojo SRI
    doc.setTextColor(200, 0, 0);
    doc.setFontSize(14);
    doc.text("F A C T U R A", 110, 35);

    doc.setTextColor(0, 0, 0);
    doc.setFontSize(10);
    doc.text(`No. ${factura.numero_factura || "000-000-000000000"}`, 110, 45);

    doc.setFontSize(9);
    doc.setFont("helvetica", "bold");
    doc.text("NÚMERO DE AUTORIZACIÓN", 110, 55);
    doc.setFont("helvetica", "normal");
    doc.text("PENDIENTE DE REGISTRO", 110, 62); // Al ser compra, la autorización es del proveedor

    doc.setFont("helvetica", "bold");
    doc.text("FECHA DE EMISIÓN:", 110, 72);
    doc.setFont("helvetica", "normal");
    doc.text(`${formatFecha(factura.fecha_emision || factura.fecha)}`, 150, 72);

    doc.text("AMBIENTE: PRODUCCIÓN", 110, 80);
    doc.text("EMISIÓN: NORMAL", 110, 88);

    // 3. Bloque Cliente (Nosotros - Almacenes Henry)
    const startY = 105;
    doc.setDrawColor(0);
    doc.setLineWidth(0.1);
    doc.rect(10, startY, 190, 25);

    doc.setFontSize(8);
    doc.setFont("helvetica", "bold");
    doc.text("Razón Social / Nombres y Apellidos:", 12, startY + 6);
    doc.setFont("helvetica", "normal");
    doc.text("ALMACENES HENRY", 65, startY + 6);

    doc.setFont("helvetica", "bold");
    doc.text("Identificación:", 145, startY + 6);
    doc.setFont("helvetica", "normal");
    doc.text("1791234567001", 165, startY + 6);

    doc.setFont("helvetica", "bold");
    doc.text("Fecha Registro:", 12, startY + 14);
    doc.setFont("helvetica", "normal");
    doc.text(formatFecha(factura.fecha), 35, startY + 14);

    doc.setFont("helvetica", "bold");
    doc.text("Dirección:", 12, startY + 22);
    doc.setFont("helvetica", "normal");
    doc.text("Carabobo, y, Riobamba 060150, Ecuador", 35, startY + 22);

    // 4. Tabla de Productos
    const tableColumn = ["Cod. Principal", "Cant", "Descripción", "P. Unitario", "Descuento", "Precio Total"];
    const tableRows = factura.detalles?.map((detalle) => {
      const precioUnitario = Number(detalle.precio_unitario) || 0;
      const subtotal = detalle.subtotal !== undefined
        ? Number(detalle.subtotal)
        : precioUnitario * Number(detalle.cantidad);

      return [
        obtenerCodigoProveedor(detalle),
        detalle.cantidad,
        `${obtenerNombreProducto(detalle)}\n${obtenerMarcaProducto(detalle)} - ${obtenerModeloProducto(detalle)}`,
        Number(precioUnitario).toFixed(2),
        "0.00",
        Number(subtotal).toFixed(2)
      ];
    });

    autoTable(doc, {
      startY: startY + 30,
      head: [tableColumn],
      body: tableRows,
      theme: 'plain',
      styles: {
        fontSize: 8,
        cellPadding: 2,
        lineColor: [0, 0, 0],
        lineWidth: 0.1,
      },
      headStyles: {
        fillColor: [255, 255, 255],
        textColor: [0, 0, 0],
        fontStyle: 'bold',
        halign: 'center',
        valign: 'middle'
      },
      columnStyles: {
        0: { halign: 'left', cellWidth: 25 },
        1: { halign: 'center', cellWidth: 15 },
        2: { halign: 'left' },
        3: { halign: 'right', cellWidth: 20 },
        4: { halign: 'right', cellWidth: 20 },
        5: { halign: 'right', cellWidth: 20 }
      },
      margin: { left: 10, right: 10 }
    });

    // 5. Pie de Página (Totales)
    const finalY = (doc as any).lastAutoTable.finalY + 5;
    const total = Number(factura.total);
    // Asumimos IVA incluido o cálculo simple si no tenemos desglose exacto en compra (IVA 15%)
    const subtotal = total / 1.15;
    const iva = total - subtotal;

    // Información Adicional (Izquierda)
    doc.setFontSize(8);
    doc.setFont("helvetica", "bold");
    doc.text("Información Adicional", 12, finalY + 5);
    doc.setFont("helvetica", "normal");
    doc.text("Documento registrado en sistema de inventario.", 12, finalY + 12);

    // Formas de Pago (Tabla pequeña)
    const pagoY = finalY + 20;
    doc.setFont("helvetica", "bold");
    doc.text("Forma de Pago", 12, pagoY);

    doc.rect(12, pagoY + 2, 110, 15); // Caja
    doc.line(80, pagoY + 2, 80, pagoY + 17); // Separador vertical

    doc.setFontSize(7);
    doc.text("OTROS CON UTILIZACION DEL SISTEMA FINANCIERO", 14, pagoY + 8);
    doc.text(`Valor: $${total.toFixed(2)}`, 82, pagoY + 8);

    // Totales (Derecha)
    const totalsX = 135;
    const totalsWidth = 65;
    const rowHeight = 6;
    let currentY = finalY;

    const drawTotalRow = (label: string, value: string) => {
      doc.rect(totalsX, currentY, totalsWidth, rowHeight);
      doc.setFont("helvetica", "normal");
      doc.text(label, totalsX + 2, currentY + 4);
      doc.text(value, totalsX + totalsWidth - 2, currentY + 4, { align: "right" });
      currentY += rowHeight;
    };

    drawTotalRow("SUBTOTAL 15%", `$${subtotal.toFixed(2)}`);
    drawTotalRow("SUBTOTAL 0%", "$0.00");
    drawTotalRow("SUBTOTAL NO OBJETO IVA", "$0.00");
    drawTotalRow("SUBTOTAL EXENTO IVA", "$0.00");
    drawTotalRow("SUBTOTAL SIN IMPUESTOS", `$${subtotal.toFixed(2)}`);
    drawTotalRow("DESCUENTO", "$0.00");
    drawTotalRow("ICE", "$0.00");
    drawTotalRow("IVA 15%", `$${iva.toFixed(2)}`);
    drawTotalRow("PROPINA", "$0.00");

    doc.setFont("helvetica", "bold");
    drawTotalRow("VALOR TOTAL", `$${total.toFixed(2)}`);

    // Guardar PDF
    doc.save(`Factura_Compra_${factura.id_factura_compra}.pdf`);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] w-full overflow-y-auto">
        <DialogHeader>
          <div className="flex justify-between items-center">
            <DialogTitle className="text-2xl font-bold">
              Factura de Compra #{factura.id_factura_compra}
            </DialogTitle>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => setIsEditing(true)} className="gap-2">
                <Edit className="w-4 h-4" />
                Modificar Datos
              </Button>
              <Button variant="outline" size="sm" onClick={() => setIsReturning(true)} className="gap-2 text-red-600 border-red-200 hover:bg-red-50">
                <RefreshCw className="w-4 h-4" />
                Devolver Productos
              </Button>
              <Button variant="outline" size="sm" onClick={handleDownloadPDF}>
                <Download className="w-4 h-4 mr-2" />
                Descargar PDF
              </Button>
              <Button variant="outline" size="sm" onClick={() => window.print()}>
                <Printer className="w-4 h-4 mr-2" />
                Imprimir
              </Button>
            </div>
          </div>
        </DialogHeader>

        <div id="factura-compra-content" className="space-y-6">
          {/* Encabezado de la Factura */}
          <div className="border-b-4 border-blue-600 pb-6 mb-6">
            <div className="flex justify-between items-start">
              <div>
                <h1 className="text-3xl font-bold text-blue-600 mb-2">ALMACENES HENRY</h1>
                <p className="text-gray-600">Sistema de Gestión de Inventario</p>
                <p className="text-sm text-gray-500 mt-2">
                  Dirección: Carabobo, y, Riobamba 060150, Ecuador
                </p>
                <p className="text-sm text-gray-500">
                  Teléfono: 098 790 7863 | Celular: 098 412 4874
                </p>
                <p className="text-sm text-gray-500">
                  Email: gladysmelendrez@live.com
                </p>
              </div>
              <div className="text-right">
                <p className="text-lg font-semibold">FACTURA DE COMPRA</p>
                <p className="text-sm text-gray-600">N° {factura.id_factura_compra}</p>
                {factura.numero_factura && (
                  <p className="text-sm text-gray-500">Número: {factura.numero_factura}</p>
                )}
                <p className="text-sm text-gray-500 mt-2">
                  {formatFecha(factura.fecha)}
                </p>
              </div>
            </div>
          </div>

          {/* Información del Proveedor y Compra */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardContent className="p-4">
                <h3 className="font-semibold text-lg mb-3 text-gray-800">DATOS DEL PROVEEDOR</h3>
                <div className="space-y-2 text-sm">
                  <p><span className="font-medium">Nombre:</span> {obtenerNombreProveedor()}</p>
                  <p><span className="font-medium">RUC:</span> {obtenerRUCProveedor()}</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <h3 className="font-semibold text-lg mb-3 text-gray-800">INFORMACIÓN DE LA COMPRA</h3>
                <div className="space-y-2 text-sm">
                  <p><span className="font-medium">Estado:</span> {getEstadoBadge(factura.estado)}</p>
                  <p><span className="font-medium">Fecha:</span> {formatFecha(factura.fecha)}</p>
                  {factura.fecha_emision && (
                    <p><span className="font-medium">Emisión:</span> {new Date(factura.fecha_emision).toLocaleDateString('es-ES')}</p>
                  )}
                  {factura.fecha_vencimiento && (
                    <p><span className="font-medium">Vencimiento:</span> {new Date(factura.fecha_vencimiento).toLocaleDateString('es-ES')}</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Detalles de Productos */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Barcode className="w-5 h-5" />
                DETALLE DE PRODUCTOS
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-12">#</TableHead>
                      <TableHead>Producto</TableHead>
                      <TableHead className="text-center">Código </TableHead>
                      <TableHead className="text-center">Cantidad</TableHead>
                      <TableHead className="text-right">Precio Unitario</TableHead>
                      <TableHead className="text-right">Subtotal</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {factura.detalles && factura.detalles.length > 0 ? (
                      factura.detalles.map((detalle, index) => {
                        const precioUnitario = Number(detalle.precio_unitario) || 0;
                        const subtotal =
                          detalle.subtotal !== undefined
                            ? Number(detalle.subtotal)
                            : precioUnitario * Number(detalle.cantidad);

                        return (
                          <TableRow key={detalle.id_detalle_compra || index}>
                            <TableCell className="font-medium">{index + 1}</TableCell>
                            <TableCell>
                              <div>
                                <div className="font-medium">{obtenerNombreProducto(detalle)}</div>
                                <div className="text-sm text-gray-500">
                                  {obtenerMarcaProducto(detalle)} - {obtenerModeloProducto(detalle)}
                                </div>
                              </div>
                            </TableCell>
                            <TableCell className="text-center">
                              <div className="flex justify-center">
                                <Badge
                                  variant="outline"
                                  className="font-mono text-xs bg-gray-50 text-gray-700 max-w-32 truncate"
                                  title={obtenerCodigoProveedor(detalle)}
                                >
                                  {obtenerCodigoProveedor(detalle)}
                                </Badge>
                              </div>
                            </TableCell>
                            <TableCell className="text-center">{detalle.cantidad}</TableCell>
                            <TableCell className="text-right">${precioUnitario.toFixed(2)}</TableCell>
                            <TableCell className="text-right font-semibold">${subtotal.toFixed(2)}</TableCell>
                          </TableRow>
                        );
                      })
                    ) : (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center py-8 text-gray-500">
                          No hay detalles disponibles para esta factura
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>



          {/* Totales */}
          <div className="flex justify-end">
            <Card className="w-full md:w-1/2">
              <CardContent className="p-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-lg">
                    <span className="font-semibold">TOTAL:</span>
                    <span className="font-bold text-2xl text-blue-600">
                      ${Number(factura.total).toLocaleString("es-ES", { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Footer */}
          <div className="border-t pt-4 text-center text-sm text-gray-500">
            <p>Comprobante de compra</p>
            <p className="mt-1">Esta factura es válida como comprobante de compra</p>
          </div>
        </div>
      </DialogContent>

      {/* Diálogo de Edición */}
      <Dialog open={isEditing} onOpenChange={setIsEditing}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Modificar Datos de Compra</DialogTitle>
            <DialogDescription>
              Modifique los datos de la factura de compra. Tenga en cuenta que cambiar la fecha o el número de factura puede afectar los reportes.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Número de Factura</Label>
              <Input
                id="edit-numero-factura"
                value={editData.numero_factura || ''}
                onChange={(e) => setEditData({ ...editData, numero_factura: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Fecha de Emisión</Label>
              <Input
                id="edit-fecha-emision"
                type="date"
                value={editData.fecha_emision ? new Date(editData.fecha_emision).toISOString().split('T')[0] : ''}
                onChange={(e) => setEditData({ ...editData, fecha_emision: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Observaciones</Label>
              <Textarea
                id="edit-observaciones"
                value={editData.observaciones || ''}
                onChange={(e) => setEditData({ ...editData, observaciones: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditing(false)}>Cancelar</Button>
            <Button onClick={handleUpdate} disabled={loading}>
              {loading ? <RefreshCw className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
              Guardar Cambios
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Diálogo de Devolución */}
      <Dialog open={isReturning} onOpenChange={setIsReturning}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Devolución de Productos</DialogTitle>
            <DialogDescription>
              Seleccione los productos y cantidades a devolver. La factura no se eliminará, pero se marcará como devuelta y se ajustará el stock.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Producto</TableHead>
                  <TableHead>Cant. Comprada</TableHead>
                  <TableHead>Cant. a Devolver</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {returnData.map((item, index) => (
                  <TableRow key={item.id_producto}>
                    <TableCell>{item.nombre}</TableCell>
                    <TableCell>{item.max_cantidad}</TableCell>
                    <TableCell>
                      <Input
                        id={`return-qty-compra-${index}`}
                        type="number"
                        min="0"
                        max={item.max_cantidad}
                        value={item.cantidad}
                        onChange={(e) => {
                          const val = parseInt(e.target.value) || 0;
                          const newData = [...returnData];
                          newData[index].cantidad = Math.min(val, item.max_cantidad);
                          setReturnData(newData);
                        }}
                        className="w-24"
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <div className="space-y-2">
              <Label>Motivo de la devolución</Label>
              <Textarea
                value={returnReason}
                onChange={(e) => setReturnReason(e.target.value)}
                placeholder="Explique la razón de la devolución..."
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsReturning(false)}>Cancelar</Button>
            <Button onClick={handleReturn} disabled={loading} variant="destructive">
              {loading ? <RefreshCw className="w-4 h-4 animate-spin mr-2" /> : null}
              Procesar Devolución
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Dialog>
  );
};

export default VerDetalles;
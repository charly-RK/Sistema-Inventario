import React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileText, Printer, Download, User, Calendar, CreditCard, DollarSign, Package, Users, Store, UserCog, Barcode } from "lucide-react";
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ventasService } from "@/services/ventas";
import { getUsuarioActual } from "@/services/auth";
import { useToast } from "@/hooks/use-toast";
import { Edit, RefreshCw, Save, X } from "lucide-react";

// Interfaces
interface Usuario {
  id_usuario: number;
  nombre: string;
  correo: string;
  rol?: string;
}

interface Producto {
  id_producto: number;
  nombre: string;
  marca?: string;
  modelo?: string;
}

interface DetalleVenta {
  id_detalle_venta?: number;
  id_producto?: number;
  cantidad: number;
  precio_unitario: number | string;
  subtotal?: number | string;
  producto?: string;
  nombre?: string;
  marca?: string;
  modelo?: string;
  codigo_principal?: string;
  producto_nombre?: string;
  producto_marca?: string;
  producto_modelo?: string;
}

interface Cliente {
  nombres?: string;
  apellidos?: string;
  cedula_ruc?: string;
  direccion?: string;
  telefono?: string;
  correo?: string;
  tipo_cliente?: string;
}

interface Credito {
  id_credito: number;
  monto_total: number | string;
  monto_pagado: number | string;
  saldo_pendiente: number | string;
  numero_cuotas: number;
  monto_cuota: number | string;
  fecha_inicio: string;
  fecha_vencimiento: string;
  estado: string;
}

interface Cuota {
  id_cuota: number;
  numero_cuota: number;
  monto: number | string;
  fecha_vencimiento: string;
  fecha_pago?: string;
  estado: string;
}

interface FacturaVenta {
  id_factura_venta: number;
  numero_factura?: string;
  fecha_emision?: string;
  fecha?: string;
  total: number;
  estado: string;
  metodo_pago?: string;
  observaciones?: string;
  cliente?: Cliente;
  usuario?: string;
  usuario_vendedor?: Usuario;
  vendedor?: Usuario;
  id_usuario_vendedor?: number;
  detalles?: DetalleVenta[];
  credito?: Credito;
  cuotas?: Cuota[];
}

interface VerFacturaVentaProps {
  factura: FacturaVenta | null;
  open: boolean;
  onClose: (open: boolean) => void;
}

const VerFacturaVenta: React.FC<VerFacturaVentaProps> = ({ factura, open, onClose }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [isReturning, setIsReturning] = useState(false);
  const [editData, setEditData] = useState<any>({});
  const [returnData, setReturnData] = useState<any[]>([]);
  const [returnReason, setReturnReason] = useState("");
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  if (!factura) return null;

  // Helper functions adapted for Sales Invoice
  const obtenerNombreProducto = (detalle: DetalleVenta): string => {
    return detalle.producto_nombre || detalle.producto || detalle.nombre || "Producto no disponible";
  };

  const obtenerMarcaProducto = (detalle: DetalleVenta): string => {
    return detalle.producto_marca || detalle.marca || "";
  };

  const obtenerModeloProducto = (detalle: DetalleVenta): string => {
    return detalle.producto_modelo || detalle.modelo || "";
  };

  const obtenerCodigoProducto = (detalle: DetalleVenta): string => {
    return detalle.codigo_principal || (detalle.id_producto ? detalle.id_producto.toString() : "N/A");
  };

  const getEstadoBadge = (estado: string) => {
    switch (estado.toLowerCase()) {
      case "pagada":
        return <Badge className="bg-green-100 text-green-800 border-green-200 px-3 py-1">Pagada</Badge>;
      case "emitida":
        return <Badge className="bg-blue-100 text-blue-800 border-blue-200 px-3 py-1">Emitida</Badge>;
      case "anulada":
        return <Badge className="bg-red-100 text-red-800 border-red-200 px-3 py-1">Anulada</Badge>;
      case "pendiente":
        return <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200 px-3 py-1">Pendiente</Badge>;
      default:
        return <Badge className="bg-gray-100 text-gray-800 border-gray-200 px-3 py-1">{estado}</Badge>;
    }
  };

  const getMetodoPagoBadge = (metodo: string) => {
    switch (metodo?.toLowerCase()) {
      case "efectivo":
        return <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">Efectivo</Badge>;
      case "tarjeta":
        return <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">Tarjeta</Badge>;
      case "transferencia":
        return <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200">Transferencia</Badge>;
      case "credito":
        return <Badge variant="outline" className="bg-orange-50 text-orange-700 border-orange-200">Crédito</Badge>;
      case "mixto":
        return <Badge variant="outline" className="bg-indigo-50 text-indigo-700 border-indigo-200">Mixto</Badge>;
      default:
        return <Badge variant="outline">{metodo || "No especificado"}</Badge>;
    }
  };

  // Initialize edit data when opening
  useEffect(() => {
    if (factura) {
      setEditData({
        metodo_pago: factura.metodo_pago,
        observaciones: factura.observaciones,
        fecha_emision: factura.fecha_emision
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
    if (!editData.fecha_emision) {
      toast({ title: "Error", description: "La fecha de emisión es requerida", variant: "destructive" });
      return;
    }
    if (!editData.metodo_pago) {
      toast({ title: "Error", description: "El método de pago es requerido", variant: "destructive" });
      return;
    }

    try {
      setLoading(true);
      if (factura) {
        await ventasService.actualizarVenta(factura.id_factura_venta, editData);
        toast({
          title: "Venta actualizada",
          description: "La venta se ha actualizado correctamente.",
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
        await ventasService.devolverVenta(factura.id_factura_venta, itemsToReturn, returnReason, idUsuario);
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

  const formatFecha = (fecha: string) =>
    new Date(fecha).toLocaleDateString("es-ES", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

  const formatFechaSimple = (fecha: string) =>
    new Date(fecha).toLocaleDateString("es-ES", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("es-ES", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
    }).format(amount);
  };

  // Obtener nombre del vendedor
  const getNombreVendedor = () => {
    if (factura.usuario_vendedor?.nombre) return factura.usuario_vendedor.nombre;
    if (factura.vendedor?.nombre) return factura.vendedor.nombre;
    if (factura.usuario && factura.usuario !== "Sistema") return factura.usuario;
    if (factura.id_usuario_vendedor) return `Vendedor ID: ${factura.id_usuario_vendedor}`;
    return "Vendedor no especificado";
  };

  // Obtener información adicional del vendedor
  const getInfoVendedor = () => {
    if (factura.usuario_vendedor) {
      return {
        nombre: factura.usuario_vendedor.nombre,
        correo: factura.usuario_vendedor.correo || "",
        rol: factura.usuario_vendedor.rol || "Vendedor"
      };
    }

    if (factura.vendedor) {
      return {
        nombre: factura.vendedor.nombre,
        correo: factura.vendedor.correo || "",
        rol: factura.vendedor.rol || "Vendedor"
      };
    }

    return {
      nombre: getNombreVendedor(),
      correo: "",
      rol: "Vendedor"
    };
  };

  const calcularSubtotal = () => {
    return factura.detalles?.reduce((total, detalle) => {
      const subtotal = detalle.subtotal !== undefined
        ? Number(detalle.subtotal)
        : Number(detalle.precio_unitario) * Number(detalle.cantidad);
      return total + subtotal;
    }, 0) || 0;
  };

  const vendedorInfo = getInfoVendedor();

  const handleDownloadPDF = () => {
    const doc = new jsPDF();

    // --- ESTILO SRI ---

    // 1. Bloque Izquierdo (Emisor)
    // Logo (Placeholder)
    doc.setFillColor(37, 99, 235); // blue-600
    doc.rect(15, 15, 80, 30, 'F'); // Fondo logo
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(22);
    doc.setFont("helvetica", "bold");
    doc.text("ALMACENES HENRY", 55, 33, { align: "center" });

    // Info Emisor
    doc.setDrawColor(0);
    doc.setLineWidth(0.1);
    doc.roundedRect(10, 50, 90, 55, 2, 2); // Caja Emisor

    doc.setTextColor(0, 0, 0);
    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    doc.text("ALMACENES HENRY", 15, 58);

    doc.setFontSize(8);
    doc.setFont("helvetica", "normal");
    doc.text("Dirección Matriz: Carabobo, y, Riobamba 060150, Ecuador", 15, 65, { maxWidth: 80 });
    doc.text("Dirección Sucursal: Carabobo, y, Riobamba 060150, Ecuador", 15, 75, { maxWidth: 80 });
    doc.text("OBLIGADO A LLEVAR CONTABILIDAD: SÍ", 15, 90);
    doc.text("CONTRIBUYENTE RÉGIMEN RIMPE", 15, 95);

    // 2. Bloque Derecho (Factura Info)
    doc.roundedRect(105, 15, 95, 90, 2, 2); // Caja Factura Info

    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.text("R.U.C.: -------------", 110, 25);

    doc.setFillColor(200, 0, 0); // Rojo SRI
    doc.setTextColor(200, 0, 0);
    doc.setFontSize(14);
    doc.text("F A C T U R A", 110, 35);

    doc.setTextColor(0, 0, 0);
    doc.setFontSize(10);
    doc.text(`No. ${factura.numero_factura || "001-001-" + factura.id_factura_venta.toString().padStart(9, '0')}`, 110, 45);

    doc.setFontSize(9);
    // doc.setFont("helvetica", "bold");
    // doc.text("NÚMERO DE AUTORIZACIÓN", 110, 55);
    // doc.setFont("helvetica", "normal");
    // doc.text("2203202301179123456700120010010000000011234567812", 110, 62, { maxWidth: 85 }); // Mock

    // doc.setFont("helvetica", "bold");
    // doc.text("FECHA Y HORA DE AUTORIZACIÓN:", 110, 72);
    // doc.setFont("helvetica", "normal");
    // doc.text(`${formatFecha(factura.fecha_emision || new Date().toISOString())}`, 165, 72);

    doc.text("AMBIENTE: PRODUCCIÓN", 110, 80);
    doc.text("EMISIÓN: NORMAL", 110, 88);

    // doc.setFont("helvetica", "bold");
    // doc.text("CLAVE DE ACCESO", 110, 96);
    // // Barcode placeholder
    // doc.setLineWidth(0.5);
    // let x = 110;
    // for (let i = 0; i < 40; i++) {
    //   doc.line(x, 98, x, 103);
    //   x += 2;
    // }
    // doc.setFontSize(7);
    // doc.text("2203202301179123456700120010010000000011234567812", 110, 105);

    // 3. Bloque Cliente
    const startY = 110;
    doc.setDrawColor(0);
    doc.setLineWidth(0.1);
    doc.rect(10, startY, 190, 25);

    doc.setFontSize(8);
    doc.setFont("helvetica", "bold");
    doc.text("Razón Social / Nombres y Apellidos:", 12, startY + 6);
    doc.setFont("helvetica", "normal");
    doc.text(`${factura.cliente?.nombres || ""} ${factura.cliente?.apellidos || ""}`.toUpperCase(), 65, startY + 6);

    doc.setFont("helvetica", "bold");
    doc.text("Identificación:", 145, startY + 6);
    doc.setFont("helvetica", "normal");
    doc.text(factura.cliente?.cedula_ruc || "9999999999", 165, startY + 6);

    doc.setFont("helvetica", "bold");
    doc.text("Fecha Emisión:", 12, startY + 14);
    doc.setFont("helvetica", "normal");
    doc.text(formatFechaSimple(factura.fecha_emision || new Date().toISOString()), 35, startY + 14);

    doc.setFont("helvetica", "bold");
    doc.text("Dirección:", 12, startY + 22);
    doc.setFont("helvetica", "normal");
    doc.text(factura.cliente?.direccion || "S/D", 35, startY + 22);

    // 4. Tabla de Productos
    const tableColumn = ["Cod. Principal", "Cant", "Descripción", "P. Unitario", "Descuento", "Precio Total"];
    const tableRows = factura.detalles?.map((detalle) => {
      const precioUnitario = Number(detalle.precio_unitario) || 0;
      const subtotal = detalle.subtotal !== undefined
        ? Number(detalle.subtotal)
        : precioUnitario * Number(detalle.cantidad);

      return [
        obtenerCodigoProducto(detalle),
        detalle.cantidad,
        `${obtenerNombreProducto(detalle)}\n${obtenerMarcaProducto(detalle)} ${obtenerModeloProducto(detalle)}`,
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

    // 5. Pie de Página (Totales y Formas de Pago)
    const finalY = (doc as any).lastAutoTable.finalY + 5;
    const subtotal = calcularSubtotal();
    const iva = subtotal * 0.12;
    const total = Number(factura.total);

    // Información Adicional (Izquierda)
    doc.setFontSize(8);
    doc.setFont("helvetica", "bold");
    doc.text("Información Adicional", 12, finalY + 5);

    doc.setFont("helvetica", "normal");
    doc.text(`Email: ${factura.cliente?.correo || "N/A"}`, 12, finalY + 12);
    doc.text(`Vendedor: ${vendedorInfo.nombre}`, 12, finalY + 17);
    if (factura.observaciones) {
      doc.text(`Observaciones: ${factura.observaciones}`, 12, finalY + 22, { maxWidth: 100 });
    }

    // Formas de Pago (Tabla pequeña)
    const pagoY = finalY + 35;
    doc.setFont("helvetica", "bold");
    doc.text("Forma de Pago", 12, pagoY);

    doc.rect(12, pagoY + 2, 110, 15); // Caja
    doc.line(80, pagoY + 2, 80, pagoY + 17); // Separador vertical

    doc.setFontSize(7);
    doc.text(factura.metodo_pago?.toUpperCase() || "OTROS CON UTILIZACION DEL SISTEMA FINANCIERO", 14, pagoY + 8);
    doc.text(`Valor: $${total.toFixed(2)}`, 82, pagoY + 8);

    // Si es crédito, mostrar cuotas
    if (factura.metodo_pago?.toLowerCase() === "credito" && factura.cuotas && factura.cuotas.length > 0) {
      let cuotaY = pagoY + 20;
      doc.setFont("helvetica", "bold");
      doc.text("Detalle de Crédito / Cuotas:", 12, cuotaY);
      cuotaY += 5;

      factura.cuotas.forEach((cuota, index) => {
        if (cuotaY > 280) { // Nueva página si se llena
          doc.addPage();
          cuotaY = 20;
        }
        doc.setFont("helvetica", "normal");
        doc.text(`Cuota ${cuota.numero_cuota}: $${Number(cuota.monto).toFixed(2)} - Vence: ${formatFechaSimple(cuota.fecha_vencimiento)}`, 14, cuotaY);
        cuotaY += 4;
      });
    }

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

    drawTotalRow("SUBTOTAL 12%", formatCurrency(subtotal));
    drawTotalRow("SUBTOTAL 0%", "$0.00");
    drawTotalRow("SUBTOTAL NO OBJETO IVA", "$0.00");
    drawTotalRow("SUBTOTAL EXENTO IVA", "$0.00");
    drawTotalRow("SUBTOTAL SIN IMPUESTOS", formatCurrency(subtotal));
    drawTotalRow("DESCUENTO", "$0.00");
    drawTotalRow("ICE", "$0.00");
    drawTotalRow("IVA 12%", formatCurrency(iva));
    drawTotalRow("PROPINA", "$0.00");

    doc.setFont("helvetica", "bold");
    drawTotalRow("VALOR TOTAL", formatCurrency(total));

    // Guardar PDF
    doc.save(`Factura_Venta_${factura.id_factura_venta}.pdf`);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[95vh] w-full overflow-y-auto p-0">
        <DialogHeader className="p-6 pb-4 border-b">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <FileText className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <DialogTitle className="text-2xl font-bold text-gray-900">
                  Factura #{factura.id_factura_venta}
                </DialogTitle>
                <p className="text-sm text-gray-500 mt-1">
                  {formatFecha(factura.fecha_emision || factura.fecha || new Date().toISOString())}
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => setIsEditing(true)} className="gap-2">
                <Edit className="w-4 h-4" />
                Modificar Datos
              </Button>
              <Button variant="outline" size="sm" onClick={() => setIsReturning(true)} className="gap-2 text-red-600 border-red-200 hover:bg-red-50">
                <RefreshCw className="w-4 h-4" />
                Devolver Productos
              </Button>
              <Button variant="outline" size="sm" onClick={handleDownloadPDF} className="gap-2">
                <Download className="w-4 h-4" />
                PDF
              </Button>
              <Button variant="outline" size="sm" onClick={() => window.print()} className="gap-2">
                <Printer className="w-4 h-4" />
                Imprimir
              </Button>
            </div>
          </div>
        </DialogHeader>

        <div id="factura-content" className="p-6 space-y-6">
          {/* Encabezado de la Factura */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Información de la Empresa */}
            <div className="lg:col-span-2 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center">
                  <FileText className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-blue-600">ALMACENES HENRY</h1>
                  <p className="text-gray-600 font-medium">Sistema de Gestión de Inventario</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="font-semibold text-gray-700">Dirección:</p>
                  <p className="text-gray-600">Carabobo, y, Riobamba 060150, Ecuador</p>
                </div>
                <div>
                  <p className="font-semibold text-gray-700">Contacto:</p>
                  <p className="text-gray-600">098 790 7863 | 098 412 4874</p>
                  <p className="text-gray-600">gladysmelendrez@live.com</p>
                </div>
                <div>
                  <p className="font-semibold text-gray-700">RUC:</p>
                  <p className="text-gray-600">---------------</p>
                </div>
                <div>
                  <p className="font-semibold text-gray-700">Obligado a llevar contabilidad:</p>
                  <p className="text-gray-600">SÍ</p>
                </div>
              </div>
            </div>

            {/* Información de la Factura */}
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-4 rounded-lg border border-blue-200">
              <div className="text-center mb-3">
                <div className="inline-block bg-blue-600 text-white px-4 py-1 rounded-full text-sm font-semibold">
                  FACTURA DE VENTA
                </div>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="font-semibold text-gray-700">N° Factura:</span>
                  <span className="font-bold text-blue-600">#{factura.id_factura_venta}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-semibold text-gray-700">Fecha Emisión:</span>
                  <span className="text-gray-600">{formatFecha(factura.fecha_emision || factura.fecha || new Date().toISOString())}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-semibold text-gray-700">Estado:</span>
                  <span>{getEstadoBadge(factura.estado)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Información del Cliente y Vendedor */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Datos del Cliente */}
            <Card className="border-l-4 border-l-blue-500">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-3">
                  <Users className="w-4 h-4 text-blue-600" />
                  <h3 className="font-semibold text-lg text-gray-800">INFORMACIÓN DEL CLIENTE</h3>
                </div>
                <div className="grid grid-cols-1 gap-3 text-sm">
                  <div>
                    <p className="font-medium text-gray-700">Nombre/Razón Social:</p>
                    <p className="text-gray-900">
                      {factura.cliente?.nombres || "N/A"} {factura.cliente?.apellidos || ""}
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="font-medium text-gray-700">Identificación:</p>
                      <p className="text-gray-900">{factura.cliente?.cedula_ruc || "N/A"}</p>
                    </div>
                    <div>
                      <p className="font-medium text-gray-700">Tipo Cliente:</p>
                      <p className="text-gray-900">
                        {factura.cliente?.tipo_cliente === "empresa" ? "Empresa" : "Persona Natural"}
                      </p>
                    </div>
                  </div>
                  {factura.cliente?.direccion && (
                    <div>
                      <p className="font-medium text-gray-700">Dirección:</p>
                      <p className="text-gray-900">{factura.cliente.direccion}</p>
                    </div>
                  )}
                  <div className="grid grid-cols-2 gap-4">
                    {factura.cliente?.telefono && (
                      <div>
                        <p className="font-medium text-gray-700">Teléfono:</p>
                        <p className="text-gray-900">{factura.cliente.telefono}</p>
                      </div>
                    )}
                    {factura.cliente?.correo && (
                      <div>
                        <p className="font-medium text-gray-700">Email:</p>
                        <p className="text-gray-900">{factura.cliente.correo}</p>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Información de la Venta y Vendedor */}
            <Card className="border-l-4 border-l-green-500">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-3">
                  <Store className="w-4 h-4 text-green-600" />
                  <h3 className="font-semibold text-lg text-gray-800">DETALLES DE LA VENTA</h3>
                </div>
                <div className="space-y-4">
                  {/* Información del Vendedor */}
                  <div className="p-3 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg border border-green-200">
                    <div className="flex items-center gap-2 mb-2">
                      <UserCog className="w-4 h-4 text-green-700" />
                      <h4 className="font-semibold text-green-800">VENDEDOR RESPONSABLE</h4>
                    </div>
                    <div className="grid grid-cols-1 gap-2 text-sm">
                      <div>
                        <span className="font-medium text-green-700">Nombre:</span>
                        <span className="ml-2 text-green-900 font-medium">{vendedorInfo.nombre}</span>
                      </div>
                      {vendedorInfo.rol && (
                        <div>
                          <span className="font-medium text-green-700">Rol:</span>
                          <Badge className="ml-2 bg-green-100 text-green-800 border-green-300 text-xs">
                            {vendedorInfo.rol}
                          </Badge>
                        </div>
                      )}
                      {vendedorInfo.correo && (
                        <div>
                          <span className="font-medium text-green-700">Email:</span>
                          <span className="ml-2 text-green-900">{vendedorInfo.correo}</span>
                        </div>
                      )}
                      {factura.id_usuario_vendedor && (
                        <div className="text-xs text-green-600 mt-1">
                          ID Vendedor: {factura.id_usuario_vendedor}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Método de Pago */}
                  <div>
                    <p className="font-medium text-gray-700">Método de Pago:</p>
                    <div className="mt-1">{getMetodoPagoBadge(factura.metodo_pago || "")}</div>
                  </div>

                  {factura.credito && (
                    <div className="p-3 bg-amber-50 rounded-lg border border-amber-200">
                      <div className="flex items-center gap-2 mb-2">
                        <Calendar className="w-4 h-4 text-amber-600" />
                        <p className="font-semibold text-amber-800">Información de Crédito</p>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div>
                          <span className="font-medium text-amber-700">N° Cuotas:</span>
                          <span className="ml-1 text-amber-800">{factura.credito.numero_cuotas}</span>
                        </div>
                        <div>
                          <span className="font-medium text-amber-700">Monto/Cuota:</span>
                          <span className="ml-1 text-amber-800">
                            {formatCurrency(Number(factura.credito.monto_cuota) || 0)}
                          </span>
                        </div>
                        {factura.credito.fecha_vencimiento && (
                          <div className="col-span-2">
                            <span className="font-medium text-amber-700">Primer Vencimiento:</span>
                            <span className="ml-1 text-amber-800">
                              {new Date(factura.credito.fecha_vencimiento).toLocaleDateString("es-ES")}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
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
                          <TableRow key={detalle.id_detalle_venta || index}>
                            <TableCell className="font-medium">{index + 1}</TableCell>
                            <TableCell>
                              <div>
                                <div className="font-medium">{obtenerNombreProducto(detalle)}</div>
                                <div className="text-sm text-gray-500">
                                  {obtenerMarcaProducto(detalle)} {obtenerModeloProducto(detalle)}
                                </div>
                              </div>
                            </TableCell>
                            <TableCell className="text-center">
                              <div className="flex justify-center">
                                <Badge
                                  variant="outline"
                                  className="font-mono text-xs bg-gray-50 text-gray-700 max-w-32 truncate"
                                  title={obtenerCodigoProducto(detalle)}
                                >
                                  {obtenerCodigoProducto(detalle)}
                                </Badge>
                              </div>
                            </TableCell>
                            <TableCell className="text-center">{detalle.cantidad}</TableCell>
                            <TableCell className="text-right">{formatCurrency(precioUnitario)}</TableCell>
                            <TableCell className="text-right font-semibold">{formatCurrency(subtotal)}</TableCell>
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

          {/* Totales y Resumen */}
          <div className="flex justify-end">
            <Card className="w-full md:w-96">
              <CardContent className="p-6">
                <div className="space-y-3">
                  <div className="flex justify-between text-base">
                    <span className="font-semibold text-gray-700">Subtotal:</span>
                    <span className="font-medium text-gray-900">
                      {formatCurrency(calcularSubtotal())}
                    </span>
                  </div>
                  <div className="flex justify-between text-base">
                    <span className="font-semibold text-gray-700">IVA (12%):</span>
                    <span className="font-medium text-gray-900">
                      {formatCurrency(calcularSubtotal() * 0.12)}
                    </span>
                  </div>
                  <div className="border-t pt-3">
                    <div className="flex justify-between text-lg">
                      <span className="font-bold text-gray-900">TOTAL:</span>
                      <span className="font-bold text-blue-600 text-xl">
                        {formatCurrency(Number(factura.total))}
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Observaciones */}
          {factura.observaciones && (
            <Card>
              <CardContent className="p-4">
                <h3 className="font-semibold text-lg mb-2 text-gray-800">OBSERVACIONES ADICIONALES</h3>
                <div className="p-3 bg-gray-50 rounded-lg border">
                  <p className="text-sm text-gray-700 leading-relaxed">{factura.observaciones}</p>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Información de Responsables */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
              <h4 className="font-semibold text-blue-800 mb-2 flex items-center gap-2">
                <UserCog className="w-4 h-4" />
                Vendedor Responsable
              </h4>
              <p className="text-blue-900 font-medium">{vendedorInfo.nombre}</p>
              {vendedorInfo.rol && (
                <p className="text-sm text-blue-700 mt-1">Rol: {vendedorInfo.rol}</p>
              )}
              {factura.id_usuario_vendedor && (
                <p className="text-xs text-blue-600 mt-1">ID: {factura.id_usuario_vendedor}</p>
              )}
            </div>

            <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
              <h4 className="font-semibold text-gray-800 mb-2 flex items-center gap-2">
                <Users className="w-4 h-4" />
                Cliente
              </h4>
              <p className="text-gray-900 font-medium">
                {factura.cliente?.nombres || "N/A"} {factura.cliente?.apellidos || ""}
              </p>
              <p className="text-sm text-gray-700 mt-1">Cédula/RUC: {factura.cliente?.cedula_ruc || "N/A"}</p>
            </div>
          </div>

          {/* Información Legal y Footer */}
          <div className="border-t pt-6 text-center text-sm text-gray-500 space-y-2">
            <p className="font-medium text-gray-600">¡Gracias por su preferencia!</p>
            <p>Esta factura es un comprobante legal válido para fines tributarios</p>
            <p className="text-xs">
              Emitido electrónicamente por Almacenes H & Asociados - Sistema de Gestión
            </p>
            <p className="text-xs text-blue-600 mt-2">
              Venta registrada por: {vendedorInfo.nombre}
            </p>
          </div>
        </div>
      </DialogContent>
      {/* Diálogo de Edición */}
      <Dialog open={isEditing} onOpenChange={setIsEditing}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Modificar Datos de Venta</DialogTitle>
            <DialogDescription>
              Modifique los datos de la factura. Tenga en cuenta que cambiar la fecha o el método de pago puede afectar los reportes.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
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
              <Label>Método de Pago</Label>
              <Select
                value={editData.metodo_pago}
                onValueChange={(val) => setEditData({ ...editData, metodo_pago: val })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Seleccione método" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="efectivo">Efectivo</SelectItem>
                  <SelectItem value="tarjeta">Tarjeta</SelectItem>
                  <SelectItem value="transferencia">Transferencia</SelectItem>
                  <SelectItem value="credito">Crédito</SelectItem>
                  <SelectItem value="mixto">Mixto</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Observaciones</Label>
              <Textarea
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
                  <TableHead>Cant. Vendida</TableHead>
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
                        id={`return-qty-${index}`}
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

export default VerFacturaVenta;
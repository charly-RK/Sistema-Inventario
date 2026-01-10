import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Download, FileText, TrendingUp, File } from "lucide-react";
import { obtenerReporteVentas, type ReporteVentas } from "@/services/reportes";
import ToastService from "@/services/toast";
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';

export default function ReporteVentas() {
  const [datos, setDatos] = useState<ReporteVentas | null>(null);
  const [loading, setLoading] = useState(false);
  const [fechaDesde, setFechaDesde] = useState("");
  const [fechaHasta, setFechaHasta] = useState("");

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    cargarReporte();
  }, []);

  // Resetear página cuando cambian los datos o se aplican filtros
  useEffect(() => {
    setCurrentPage(1);
  }, [datos]);

  const cargarReporte = async () => {
    try {
      setLoading(true);
      const data = await obtenerReporteVentas(fechaDesde || undefined, fechaHasta || undefined);
      setDatos(data);
    } catch (error) {
      ToastService.error("Error al cargar reporte de ventas");
    } finally {
      setLoading(false);
    }
  };

  const formatFecha = (fecha: string) => {
    return new Date(fecha).toLocaleDateString("es-ES", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const exportarPDF = () => {
    if (!datos) return;
    const doc = new jsPDF();

    doc.setFontSize(18);
    doc.text("Reporte de Ventas", 14, 15);
    doc.setFontSize(10);
    doc.text(`Fecha de generación: ${new Date().toLocaleDateString()}`, 14, 25);
    doc.text(`Total Ventas: ${datos.totales.total_ventas} | Monto Total: $${parseFloat(datos.totales.total_monto.toString()).toFixed(2)}`, 14, 30);

    const tableColumn = ["ID", "Fecha", "Cliente", "Total", "Estado", "Método", "Vendedor"];
    const tableRows = datos.ventas.map(v => [
      v.id_factura_venta,
      formatFecha(v.fecha_emision),
      v.cliente_nombre || "N/A",
      `$${parseFloat(v.total.toString()).toFixed(2)}`,
      v.estado,
      v.metodo_pago,
      v.vendedor
    ]);

    autoTable(doc, {
      head: [tableColumn],
      body: tableRows,
      startY: 35,
      theme: 'grid',
      styles: { fontSize: 8 },
      headStyles: { fillColor: [41, 128, 185] }
    });

    doc.save(`reporte_ventas_${new Date().toISOString().split('T')[0]}.pdf`);
    ToastService.success("Reporte PDF exportado correctamente");
  };

  const exportarExcel = () => {
    if (!datos) return;
    const ws = XLSX.utils.json_to_sheet(datos.ventas.map(v => ({
      ID: v.id_factura_venta,
      Fecha: formatFecha(v.fecha_emision),
      Cliente: v.cliente_nombre || "N/A",
      Cedula: v.cliente_cedula || "N/A",
      Total: parseFloat(v.total.toString()),
      Estado: v.estado,
      MetodoPago: v.metodo_pago,
      Vendedor: v.vendedor,
      Productos: v.cantidad_productos
    })));

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Ventas");
    XLSX.writeFile(wb, `reporte_ventas_${new Date().toISOString().split('T')[0]}.xlsx`);

    ToastService.success("Reporte Excel exportado correctamente");
  };

  const getEstadoBadge = (estado: string) => {
    switch (estado) {
      case "pagada":
        return <Badge className="bg-green-100 text-green-800">Pagada</Badge>;
      case "emitida":
        return <Badge className="bg-yellow-100 text-yellow-800">Emitida</Badge>;
      default:
        return <Badge className="bg-gray-100 text-gray-800">{estado}</Badge>;
    }
  };

  // Lógica de paginación
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = datos?.ventas.slice(indexOfFirstItem, indexOfLastItem) || [];
  const totalPages = Math.ceil((datos?.ventas.length || 0) / itemsPerPage);

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
    }
  };

  return (
    <div className="flex-1 space-y-6 p-6 bg-gradient-dashboard min-h-screen">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Reporte de Ventas</h1>
          <p className="text-muted-foreground">Análisis detallado de todas las ventas registradas</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={cargarReporte} disabled={loading}>
            <FileText className="w-4 h-4 mr-2" />
            Actualizar
          </Button>
          <Button onClick={exportarExcel} disabled={loading || !datos} className="bg-green-600 hover:bg-green-700">
            <FileText className="w-4 h-4 mr-2" />
            Excel
          </Button>
          <Button onClick={exportarPDF} disabled={loading || !datos} className="bg-red-600 hover:bg-red-700">
            <File className="w-4 h-4 mr-2" />
            PDF
          </Button>
        </div>
      </div>

      {/* Filtros */}
      <Card>
        <CardHeader>
          <CardTitle>Filtros</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label htmlFor="fecha-desde" className="text-sm text-gray-600 mb-1 block">
                Desde:
              </label>
              <Input
                id="fecha-desde"
                type="date"
                value={fechaDesde}
                onChange={(e) => setFechaDesde(e.target.value)}
              />
            </div>

            <div>
              <label htmlFor="fecha-hasta" className="text-sm text-gray-600 mb-1 block">
                Hasta:
              </label>
              <Input
                id="fecha-hasta"
                type="date"
                value={fechaHasta}
                onChange={(e) => setFechaHasta(e.target.value)}
              />
            </div>

            <div className="flex items-end">
              <Button onClick={cargarReporte} disabled={loading} className="w-full">
                Aplicar Filtros
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Resumen */}
      {datos && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
            <CardContent className="p-4">
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-sm font-medium text-blue-600">Total Ventas</p>
                  <p className="text-2xl font-bold text-blue-900">{datos.totales.total_ventas}</p>
                </div>
                <TrendingUp className="h-8 w-8 text-blue-400" />
              </div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
            <CardContent className="p-4">
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-sm font-medium text-green-600">Monto Total</p>
                  <p className="text-2xl font-bold text-green-900">
                    ${parseFloat(datos.totales.total_monto.toString()).toLocaleString("es-ES", { minimumFractionDigits: 2 })}
                  </p>
                </div>
                <FileText className="h-8 w-8 text-green-400" />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Tabla de ventas */}
      <Card>
        <CardHeader>
          <CardTitle>Detalle de Ventas</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8 text-muted-foreground">Cargando reporte...</div>
          ) : datos && datos.ventas.length > 0 ? (
            <>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      {/* <TableHead>ID</TableHead> */}
                      <TableHead>Fecha</TableHead>
                      <TableHead>Cliente</TableHead>
                      <TableHead>Cédula/RUC</TableHead>
                      <TableHead>Total</TableHead>
                      <TableHead>Estado</TableHead>
                      <TableHead>Método Pago</TableHead>
                      <TableHead>Vendedor</TableHead>
                      <TableHead>Productos</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {currentItems.map((venta) => (
                      <TableRow key={venta.id_factura_venta}>
                        {/* <TableCell className="font-medium">#{venta.id_factura_venta}</TableCell> */}
                        <TableCell>{formatFecha(venta.fecha_emision)}</TableCell>
                        <TableCell>{venta.cliente_nombre || "N/A"}</TableCell>
                        <TableCell>{venta.cliente_cedula || "N/A"}</TableCell>
                        <TableCell>${parseFloat(venta.total.toString()).toLocaleString("es-ES", { minimumFractionDigits: 2 })}</TableCell>
                        <TableCell>{getEstadoBadge(venta.estado)}</TableCell>
                        <TableCell>{venta.metodo_pago}</TableCell>
                        <TableCell>{venta.vendedor}</TableCell>
                        <TableCell>{venta.cantidad_productos}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Pagination Controls */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between mt-4">
                  <div className="text-sm text-gray-500">
                    Mostrando {indexOfFirstItem + 1} a {Math.min(indexOfLastItem, datos.ventas.length)} de {datos.ventas.length} registros
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handlePageChange(currentPage - 1)}
                      disabled={currentPage === 1}
                    >
                      Anterior
                    </Button>
                    <div className="flex items-center px-2">
                      Página {currentPage} de {totalPages}
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handlePageChange(currentPage + 1)}
                      disabled={currentPage === totalPages}
                    >
                      Siguiente
                    </Button>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-8 text-muted-foreground">No hay ventas para mostrar</div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}



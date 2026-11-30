import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Download, AlertTriangle, TrendingDown, File, FileText } from "lucide-react";
import { obtenerReporteStockBajo, type ReporteStockBajo } from "@/services/reportes";
import ToastService from "@/services/toast";
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';

export default function ReporteStockBajo() {
  const [datos, setDatos] = useState<ReporteStockBajo | null>(null);
  const [loading, setLoading] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    cargarReporte();
  }, []);

  // Resetear página cuando cambian los datos
  useEffect(() => {
    setCurrentPage(1);
  }, [datos]);

  const cargarReporte = async () => {
    try {
      setLoading(true);
      const data = await obtenerReporteStockBajo();
      setDatos(data);
    } catch (error) {
      ToastService.error("Error al cargar reporte de stock bajo");
    } finally {
      setLoading(false);
    }
  };

  const exportarPDF = () => {
    if (!datos) return;
    const doc = new jsPDF();

    doc.setFontSize(18);
    doc.text("Reporte de Stock Bajo", 14, 15);
    doc.setFontSize(10);
    doc.text(`Fecha de generación: ${new Date().toLocaleDateString()}`, 14, 25);
    doc.text(`Total Productos Críticos: ${datos.total}`, 14, 30);

    const tableColumn = ["Producto", "Marca", "Stock Actual", "Mínimo", "Categoría", "Criticidad"];
    const tableRows = datos.productos.map(p => [
      p.nombre,
      p.marca || "N/A",
      p.cantidad_disponible,
      p.stock_minimo,
      p.categoria || "N/A",
      p.criticidad.toUpperCase()
    ]);

    autoTable(doc, {
      head: [tableColumn],
      body: tableRows,
      startY: 35,
      theme: 'grid',
      styles: { fontSize: 8 },
      headStyles: { fillColor: [231, 76, 60] }
    });

    doc.save(`reporte_stock_bajo_${new Date().toISOString().split('T')[0]}.pdf`);
    ToastService.success("Reporte PDF exportado correctamente");
  };

  const exportarExcel = () => {
    if (!datos) return;
    const ws = XLSX.utils.json_to_sheet(datos.productos.map(p => ({
      Producto: p.nombre,
      Marca: p.marca || "N/A",
      Modelo: p.modelo || "N/A",
      StockActual: p.cantidad_disponible,
      StockMinimo: p.stock_minimo,
      Porcentaje: `${p.porcentaje_stock.toFixed(1)}%`,
      Categoria: p.categoria || "N/A",
      Criticidad: p.criticidad,
      Precio: p.precio
    })));

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Stock Bajo");
    XLSX.writeFile(wb, `reporte_stock_bajo_${new Date().toISOString().split('T')[0]}.xlsx`);

    ToastService.success("Reporte Excel exportado correctamente");
  };

  const getCriticidadBadge = (criticidad: string) => {
    switch (criticidad) {
      case "alta":
        return <Badge variant="destructive">ALTA</Badge>;
      case "media":
        return <Badge className="bg-yellow-100 text-yellow-800">MEDIA</Badge>;
      case "baja":
        return <Badge variant="outline">BAJA</Badge>;
      default:
        return <Badge variant="outline">{criticidad}</Badge>;
    }
  };

  // Lógica de paginación
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = datos?.productos.slice(indexOfFirstItem, indexOfLastItem) || [];
  const totalPages = Math.ceil((datos?.productos.length || 0) / itemsPerPage);

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
    }
  };

  return (
    <div className="flex-1 space-y-6 p-6 bg-gradient-dashboard min-h-screen">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Reporte de Stock Bajo</h1>
          <p className="text-muted-foreground">Productos que requieren reabastecimiento urgente</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={cargarReporte} disabled={loading}>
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

      {/* Resumen */}
      {datos && (
        <Card className="bg-gradient-to-br from-yellow-50 to-yellow-100 border-yellow-200">
          <CardContent className="p-4">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm font-medium text-yellow-600">Total Productos con Stock Bajo</p>
                <p className="text-2xl font-bold text-yellow-900">{datos.total}</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-yellow-400" />
            </div>
          </CardContent>
        </Card>
      )}

      {/* Tabla de productos */}
      <Card>
        <CardHeader>
          <CardTitle>Productos con Stock Bajo</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8 text-muted-foreground">Cargando reporte...</div>
          ) : datos && datos.productos.length > 0 ? (
            <>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Producto</TableHead>
                      <TableHead>Categoría</TableHead>
                      <TableHead>Stock Actual</TableHead>
                      <TableHead>Stock Mínimo</TableHead>
                      <TableHead>Porcentaje</TableHead>
                      <TableHead>Criticidad</TableHead>
                      <TableHead>Precio</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {currentItems.map((producto) => (
                      <TableRow key={producto.id_producto}>
                        <TableCell>
                          <div>
                            <div className="font-medium">{producto.nombre}</div>
                            <div className="text-sm text-muted-foreground">
                              {producto.marca} {producto.modelo}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>{producto.categoria || "Sin categoría"}</TableCell>
                        <TableCell className="font-semibold text-warning">{producto.cantidad_disponible}</TableCell>
                        <TableCell>{producto.stock_minimo}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <TrendingDown className="h-4 w-4 text-warning" />
                            {producto.porcentaje_stock.toFixed(1)}%
                          </div>
                        </TableCell>
                        <TableCell>{getCriticidadBadge(producto.criticidad)}</TableCell>
                        <TableCell>${parseFloat(producto.precio.toString()).toFixed(2)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Pagination Controls */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between mt-4">
                  <div className="text-sm text-gray-500">
                    Mostrando {indexOfFirstItem + 1} a {Math.min(indexOfLastItem, datos.productos.length)} de {datos.productos.length} registros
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
            <div className="text-center py-8 text-muted-foreground">No hay productos con stock bajo</div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}



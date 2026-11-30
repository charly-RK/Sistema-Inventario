import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Download, ArrowUpDown, Package, File, FileText } from "lucide-react";
import { obtenerReporteMovimientos, type ReporteMovimientos } from "@/services/reportes";
import ToastService from "@/services/toast";
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';

export default function ReporteMovimientos() {
  const [datos, setDatos] = useState<ReporteMovimientos | null>(null);
  const [loading, setLoading] = useState(false);
  const [fechaDesde, setFechaDesde] = useState("");
  const [fechaHasta, setFechaHasta] = useState("");
  const [tipoMovimiento, setTipoMovimiento] = useState("");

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
      const data = await obtenerReporteMovimientos(
        fechaDesde || undefined,
        fechaHasta || undefined,
        tipoMovimiento || undefined
      );
      setDatos(data);
    } catch (error) {
      ToastService.error("Error al cargar reporte de movimientos");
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
    doc.text("Reporte de Movimientos", 14, 15);
    doc.setFontSize(10);
    doc.text(`Fecha de generación: ${new Date().toLocaleDateString()}`, 14, 25);

    const tableColumn = ["Fecha", "Tipo", "Producto", "Cant.", "Usuario", "Obs."];
    const tableRows = datos.movimientos.map(m => [
      formatFecha(m.fecha),
      m.tipo_movimiento.toUpperCase(),
      m.producto,
      m.cantidad,
      m.usuario || "N/A",
      m.observaciones || ""
    ]);

    autoTable(doc, {
      head: [tableColumn],
      body: tableRows,
      startY: 30,
      theme: 'grid',
      styles: { fontSize: 8 },
      headStyles: { fillColor: [142, 68, 173] }
    });

    doc.save(`reporte_movimientos_${new Date().toISOString().split('T')[0]}.pdf`);
    ToastService.success("Reporte PDF exportado correctamente");
  };

  const exportarExcel = () => {
    if (!datos) return;
    const ws = XLSX.utils.json_to_sheet(datos.movimientos.map(m => ({
      Fecha: formatFecha(m.fecha),
      Tipo: m.tipo_movimiento,
      Producto: m.producto,
      Marca: m.marca,
      Modelo: m.modelo,
      Cantidad: m.cantidad,
      Usuario: m.usuario,
      Observaciones: m.observaciones
    })));

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Movimientos");
    XLSX.writeFile(wb, `reporte_movimientos_${new Date().toISOString().split('T')[0]}.xlsx`);

    ToastService.success("Reporte Excel exportado correctamente");
  };

  const getTipoBadge = (tipo: string) => {
    const colors: Record<string, string> = {
      entrada: "bg-green-100 text-green-800",
      salida: "bg-red-100 text-red-800",
      venta: "bg-blue-100 text-blue-800",
      compra: "bg-purple-100 text-purple-800",
      devolucion: "bg-orange-100 text-orange-800",
    };
    return (
      <Badge className={colors[tipo] || "bg-gray-100 text-gray-800"}>
        {tipo.toUpperCase()}
      </Badge>
    );
  };

  // Lógica de paginación
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = datos?.movimientos.slice(indexOfFirstItem, indexOfLastItem) || [];
  const totalPages = Math.ceil((datos?.movimientos.length || 0) / itemsPerPage);

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
    }
  };

  return (
    <div className="flex-1 space-y-6 p-6 bg-gradient-dashboard min-h-screen">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Reporte de Movimientos</h1>
          <p className="text-muted-foreground">Historial de todos los movimientos de inventario</p>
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

      {/* Filtros */}
      <Card>
        <CardHeader>
          <CardTitle>Filtros</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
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

            <div>
              <label className="text-sm text-gray-600 mb-1 block">Tipo Movimiento:</label>
              <Select
                value={tipoMovimiento || "todos"}
                onValueChange={(val) => setTipoMovimiento(val === "todos" ? "" : val)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Todos" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="todos">Todos</SelectItem>
                  <SelectItem value="entrada">Entrada</SelectItem>
                  <SelectItem value="salida">Salida</SelectItem>
                  <SelectItem value="venta">Venta</SelectItem>
                  <SelectItem value="compra">Compra</SelectItem>
                  <SelectItem value="devolucion">Devolución</SelectItem>
                </SelectContent>
              </Select>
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
      {datos && datos.resumen.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          {datos.resumen.map((item) => (
            <Card key={item.tipo_movimiento} className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
              <CardContent className="p-4">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-sm font-medium text-blue-600">{item.tipo_movimiento.toUpperCase()}</p>
                    <p className="text-xl font-bold text-blue-900">{item.cantidad}</p>
                    <p className="text-xs text-blue-700">Total: {item.total_cantidad} unidades</p>
                  </div>
                  <ArrowUpDown className="h-6 w-6 text-blue-400" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Tabla de movimientos */}
      <Card>
        <CardHeader>
          <CardTitle>Historial de Movimientos</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8 text-muted-foreground">Cargando reporte...</div>
          ) : datos && datos.movimientos.length > 0 ? (
            <>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Fecha</TableHead>
                      <TableHead>Tipo</TableHead>
                      <TableHead>Producto</TableHead>
                      <TableHead>Cantidad</TableHead>
                      <TableHead>Usuario</TableHead>
                      <TableHead>Observaciones</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {currentItems.map((movimiento) => (
                      <TableRow key={movimiento.id_movimiento}>
                        <TableCell>{formatFecha(movimiento.fecha)}</TableCell>
                        <TableCell>{getTipoBadge(movimiento.tipo_movimiento)}</TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium">{movimiento.producto}</div>
                            <div className="text-sm text-muted-foreground">
                              {movimiento.marca} {movimiento.modelo}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="font-semibold">{movimiento.cantidad}</TableCell>
                        <TableCell>{movimiento.usuario || "N/A"}</TableCell>
                        <TableCell className="max-w-xs truncate">{movimiento.observaciones || "N/A"}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Pagination Controls */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between mt-4">
                  <div className="text-sm text-gray-500">
                    Mostrando {indexOfFirstItem + 1} a {Math.min(indexOfLastItem, datos.movimientos.length)} de {datos.movimientos.length} registros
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
            <div className="text-center py-8 text-muted-foreground">No hay movimientos para mostrar</div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}



import { useEffect, useState, useMemo } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Progress } from "@/components/ui/progress"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table"
import {
  Download,
  FileText,
  AlertTriangle,
  Package,
  Warehouse,
  TrendingDown,
  Search,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  ArrowRight,
  LayoutGrid,
  List,
  File,
  Eye
} from "lucide-react"
import { obtenerDatosInventario, type DatosInventario } from "@/services/inventario"
import ToastService from "@/services/toast"
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import * as XLSX from 'xlsx'

export default function Inventario() {
  const [datos, setDatos] = useState<DatosInventario | null>(null);
  const [loading, setLoading] = useState(true);

  // Filtros y Búsqueda
  const [searchTerm, setSearchTerm] = useState("");
  const [viewMode, setViewMode] = useState<"table" | "grid">("table");
  const [sortConfig, setSortConfig] = useState<{ key: string; direction: "asc" | "desc" } | null>(null);
  const [activeTab, setActiveTab] = useState("inventario");

  // Paginación
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    cargarDatos();
  }, []);

  // Reset pagina al cambiar filtros
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  const cargarDatos = async () => {
    try {
      setLoading(true);
      const data = await obtenerDatosInventario();
      setDatos(data);
    } catch (error) {
      ToastService.error("Error al cargar datos de inventario");
    } finally {
      setLoading(false);
    }
  };

  // Lógica de filtrado y ordenamiento
  const filteredCategories = useMemo(() => {
    if (!datos) return [];

    let result = datos.porCategoria.filter(cat =>
      cat.categoria.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (sortConfig) {
      result.sort((a, b) => {
        // @ts-ignore
        const aValue = a[sortConfig.key];
        // @ts-ignore
        const bValue = b[sortConfig.key];

        if (aValue < bValue) return sortConfig.direction === "asc" ? -1 : 1;
        if (aValue > bValue) return sortConfig.direction === "asc" ? 1 : -1;
        return 0;
      });
    }

    return result;
  }, [datos, searchTerm, sortConfig]);

  // Lógica de Paginación
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredCategories.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredCategories.length / itemsPerPage);

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
    }
  };

  const handleSort = (key: string) => {
    let direction: "asc" | "desc" = "asc";
    if (sortConfig && sortConfig.key === key && sortConfig.direction === "asc") {
      direction = "desc";
    }
    setSortConfig({ key, direction });
  };

  const getSortIcon = (key: string) => {
    if (!sortConfig || sortConfig.key !== key) return <ArrowUpDown className="w-3 h-3 ml-1" />;
    return sortConfig.direction === "asc" ? <ArrowUp className="w-3 h-3 ml-1 text-primary" /> : <ArrowDown className="w-3 h-3 ml-1 text-primary" />;
  };

  const exportarExcel = () => {
    if (!datos) return;

    let wsData: any[] = [];
    let sheetName = "Inventario";

    if (activeTab === "reabastecimiento") {
      sheetName = "Reabastecimiento";
      wsData = datos.porCategoria
        .filter(c => {
          const bod = parseInt(c.bodega.toString());
          const ex = parseInt(c.exhibicion.toString());
          return bod > 0 && (ex === 0 || bod > ex * 2);
        })
        .map(cat => ({
          Categoría: cat.categoria,
          'En Bodega': cat.bodega,
          'En Exhibición': cat.exhibicion,
          'Acción Sugerida': 'Mover a Exhibición'
        }));
    } else if (activeTab === "alertas") {
      sheetName = "Alertas";
      wsData = datos.alertasStock.map(alerta => ({
        Producto: alerta.producto,
        Categoría: alerta.categoria,
        'Stock Actual': alerta.actual,
        'Stock Mínimo': alerta.minimo,
        Criticidad: alerta.criticidad
      }));
    } else {
      // General
      wsData = datos.porCategoria.map(cat => ({
        Categoría: cat.categoria,
        'Total Productos': cat.total_productos,
        'Cantidad Total': cat.cantidad_total,
        'Valor Total': parseFloat(cat.valor_total.toString()),
        'Exhibición': cat.exhibicion,
        'Bodega': cat.bodega,
        'Stock Bajo': cat.stock_bajo
      }));
    }

    if (wsData.length === 0) {
      ToastService.info("No hay datos para exportar en esta vista");
      return;
    }

    const ws = XLSX.utils.json_to_sheet(wsData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, sheetName);

    XLSX.writeFile(wb, `reporte_${sheetName.toLowerCase()}_${new Date().toISOString().split('T')[0]}.xlsx`);
    ToastService.success(`Reporte Excel de ${sheetName} exportado`);
  };

  const exportarPDF = () => {
    if (!datos) return;
    const doc = new jsPDF();
    const fecha = new Date().toLocaleDateString();

    doc.setFontSize(18);

    let title = "Reporte de Inventario";
    let filterData: any[] = [];
    let columns: string[] = [];

    if (activeTab === "reabastecimiento") {
      title = "Reporte de Sugerencias de Reabastecimiento";
      columns = ["Categoría", "Bodega", "Exhibición", "Acción"];

      const items = datos.porCategoria.filter(c => {
        const bod = parseInt(c.bodega.toString());
        const ex = parseInt(c.exhibicion.toString());
        return bod > 0 && (ex === 0 || bod > ex * 2);
      });

      filterData = items.map(c => [
        c.categoria,
        c.bodega,
        c.exhibicion,
        "Trasladar a Exhibición"
      ]);

    } else if (activeTab === "alertas") {
      title = "Reporte de Alertas Críticas de Stock";
      columns = ["Producto", "Categoría", "Actual", "Mínimo", "Criticidad"];
      filterData = datos.alertasStock.map(a => [
        a.producto,
        a.categoria,
        a.actual,
        a.minimo,
        a.criticidad.toUpperCase()
      ]);

    } else {
      title = "Reporte General de Inventario";
      columns = ["Categoría", "Items", "Stock Total", "Valor", "Exhibición", "Bodega"];
      filterData = datos.porCategoria.map(c => [
        c.categoria,
        c.total_productos,
        c.cantidad_total,
        `$${parseFloat(c.valor_total.toString()).toLocaleString()}`,
        c.exhibicion,
        c.bodega
      ]);
    }

    doc.text(title, 14, 15);
    doc.setFontSize(10);
    doc.text(`Fecha de generación: ${fecha}`, 14, 25);

    autoTable(doc, {
      head: [columns],
      body: filterData,
      startY: 35,
      theme: 'grid',
      styles: { fontSize: 8 },
      headStyles: { fillColor: [41, 128, 185] }
    });

    doc.save(`reporte_${activeTab}_${new Date().toISOString().split('T')[0]}.pdf`);
    ToastService.success(`Reporte PDF de ${activeTab} exportado`);
  };

  const handleVerItems = (categoria: string) => {
    setSearchTerm(categoria);
    setActiveTab("inventario");
    setViewMode("table");
  };

  const getCriticidadBadge = (criticidad: string) => {
    const variants = {
      alta: "destructive",
      media: "outline",
      baja: "secondary"
    } as const
    return <Badge variant={variants[criticidad as keyof typeof variants]}>{criticidad.toUpperCase()}</Badge>
  }

  return (
    <div className="flex-1 space-y-6 p-6 bg-gradient-dashboard min-h-screen">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Gestión Operativa</h1>
          <p className="text-muted-foreground">
            Control detallado y reabastecimiento de inventario
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline" onClick={exportarPDF} disabled={loading || !datos} className="border-red-200 text-red-700 hover:bg-red-50 hover:text-red-800">
            <File className="w-4 h-4 mr-2" />
            PDF ({activeTab === 'inventario' ? 'General' : activeTab === 'reabastecimiento' ? 'Traslados' : 'Alertas'})
          </Button>
          <Button className="bg-gradient-primary" onClick={exportarExcel} disabled={loading || !datos}>
            <Download className="w-4 h-4 mr-2" />
            Excel ({activeTab === 'inventario' ? 'General' : activeTab === 'reabastecimiento' ? 'Traslados' : 'Alertas'})
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="inventario">Inventario General</TabsTrigger>
          <TabsTrigger value="reabastecimiento">Para Reabastecer</TabsTrigger>
          <TabsTrigger value="alertas">Alertas Críticas</TabsTrigger>
        </TabsList>

        <TabsContent value="inventario" className="space-y-6">
          {loading ? (
            <div className="text-center py-8 text-muted-foreground">Cargando inventario...</div>
          ) : datos ? (
            <Card className="shadow-card border-none">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle>Detalle de Inventario por Categoría</CardTitle>
                  <div className="flex items-center space-x-2">
                    <div className="relative">
                      <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="search-category"
                        type="search"
                        placeholder="Buscar categoría..."
                        className="pl-8 w-[200px] h-9"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                      />
                    </div>
                    <div className="border rounded-md flex p-1 bg-muted/20">
                      <Button
                        variant={viewMode === 'table' ? 'secondary' : 'ghost'}
                        size="icon"
                        className="h-7 w-7"
                        onClick={() => setViewMode('table')}
                      >
                        <List className="h-4 w-4" />
                      </Button>
                      <Button
                        variant={viewMode === 'grid' ? 'secondary' : 'ghost'}
                        size="icon"
                        className="h-7 w-7"
                        onClick={() => setViewMode('grid')}
                      >
                        <LayoutGrid className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {viewMode === 'table' ? (
                  <>
                    <div className="rounded-md border">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead className="cursor-pointer hover:bg-muted/50" onClick={() => handleSort('categoria')}>
                              <span className="flex items-center">Categoría {getSortIcon('categoria')}</span>
                            </TableHead>
                            <TableHead className="text-right cursor-pointer hover:bg-muted/50" onClick={() => handleSort('total_productos')}>
                              <span className="flex items-center justify-end">Items Únicos {getSortIcon('total_productos')}</span>
                            </TableHead>
                            <TableHead className="text-right cursor-pointer hover:bg-muted/50" onClick={() => handleSort('cantidad_total')}>
                              <span className="flex items-center justify-end">Stock Total {getSortIcon('cantidad_total')}</span>
                            </TableHead>
                            <TableHead className="text-right cursor-pointer hover:bg-muted/50" onClick={() => handleSort('valor_total')}>
                              <span className="flex items-center justify-end">Valor Total {getSortIcon('valor_total')}</span>
                            </TableHead>
                            <TableHead className="text-center">Distribución</TableHead>
                            <TableHead className="text-right">Estado</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {currentItems.length > 0 ? (
                            currentItems.map((cat) => {
                              const total = parseInt(cat.cantidad_total.toString()) || 0;
                              const ex = parseInt(cat.exhibicion.toString()) || 0;
                              const bod = parseInt(cat.bodega.toString()) || 0;
                              const percentEx = total > 0 ? Math.round((ex / total) * 100) : 0;

                              return (
                                <TableRow key={cat.categoria}>
                                  <TableCell className="font-medium">{cat.categoria}</TableCell>
                                  <TableCell className="text-right">{cat.total_productos}</TableCell>
                                  <TableCell className="text-right">{total}</TableCell>
                                  <TableCell className="text-right font-medium text-success">
                                    ${parseFloat(cat.valor_total.toString()).toLocaleString()}
                                  </TableCell>
                                  <TableCell className="w-[200px]">
                                    <div className="space-y-1">
                                      <div className="flex justify-between text-xs text-muted-foreground">
                                        <span>Exh: {ex}</span>
                                        <span>Bod: {bod}</span>
                                      </div>
                                      <Progress value={percentEx} className="h-2" />
                                    </div>
                                  </TableCell>
                                  <TableCell className="text-right">
                                    {cat.stock_bajo > 0 ? (
                                      <Badge variant="destructive">{cat.stock_bajo} Alertas</Badge>
                                    ) : (
                                      <Badge variant="outline" className="text-green-600 border-green-200 bg-green-50">OK</Badge>
                                    )}
                                  </TableCell>
                                </TableRow>
                              )
                            })
                          ) : (
                            <TableRow>
                              <TableCell colSpan={6} className="text-center h-24">
                                No se encontraron categorías
                              </TableCell>
                            </TableRow>
                          )}
                        </TableBody>
                      </Table>
                    </div>
                    {/* Pagination Controls */}
                    {totalPages > 1 && (
                      <div className="flex items-center justify-between mt-4">
                        <div className="text-sm text-gray-500">
                          Mostrando {indexOfFirstItem + 1} a {Math.min(indexOfLastItem, filteredCategories.length)} de {filteredCategories.length} categorías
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
                          <div className="flex items-center px-2 text-sm font-medium">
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
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {currentItems.map(cat => (
                      <Card key={cat.categoria} className="border shadow-none bg-card hover:bg-accent/5 transition-colors">
                        <CardHeader className="pb-2">
                          <CardTitle className="text-base flex justify-between">
                            {cat.categoria}
                            {cat.stock_bajo > 0 && <AlertTriangle className="h-4 w-4 text-destructive" />}
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-2 text-sm">
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Total Items:</span>
                              <span className="font-medium">{cat.cantidad_total}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Valor:</span>
                              <span className="font-medium text-success">${parseFloat(cat.valor_total.toString()).toLocaleString()}</span>
                            </div>
                            <div className="pt-2">
                              <div className="flex justify-between text-xs mb-1">
                                <span>Exhibición: {cat.exhibicion}</span>
                                <span>Bodega: {cat.bodega}</span>
                              </div>
                              <Progress value={(parseInt(cat.exhibicion.toString()) / parseInt(cat.cantidad_total.toString())) * 100} className="h-1.5" />
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          ) : null}
        </TabsContent>

        <TabsContent value="reabastecimiento" className="space-y-6">
          {datos ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="shadow-card border-l-4 border-l-yellow-500">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Warehouse className="h-5 w-5 text-yellow-600" />
                    Sugerencias de Traslado (Bodega → Exhibición)
                  </CardTitle>
                  <CardDescription>
                    Categorías con mucho stock en bodega pero poco en exhibición
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {datos.porCategoria
                      .filter(c => {
                        const bod = parseInt(c.bodega.toString());
                        const ex = parseInt(c.exhibicion.toString());
                        // Recomendar si hay en bodega y (exhibicion es 0 o bodega es mas del doble que exhibicion)
                        return bod > 0 && (ex === 0 || bod > ex * 2);
                      })
                      .map(c => (
                        <div key={c.categoria} className="flex items-center justify-between p-4 border rounded-lg bg-card hover:bg-accent/5 transition-colors border-l-4 border-l-yellow-500 shadow-sm">
                          <div>
                            <p className="font-semibold text-lg">{c.categoria}</p>
                            <div className="flex items-center gap-2 mt-1">
                               <span className="text-sm text-muted-foreground">Bodega: <span className="text-foreground font-medium">{c.bodega}</span></span>
                               <ArrowRight className="w-3 h-3 text-muted-foreground" />
                               <span className="text-sm text-muted-foreground">Exhibición: <span className="text-destructive font-medium">{c.exhibicion}</span></span>
                            </div>
                          </div>
                          <Button
                            size="sm"
                            className="bg-yellow-100 text-yellow-800 hover:bg-yellow-200 border-yellow-300 border font-medium shadow-sm transition-all hover:scale-105"
                            onClick={() => handleVerItems(c.categoria)}
                          >
                            <Eye className="w-4 h-4 mr-2" />
                            Ver Items
                          </Button>
                        </div>
                      ))}
                    {datos.porCategoria.length > 0 && datos.porCategoria.filter(c => {
                      const bod = parseInt(c.bodega.toString());
                      const ex = parseInt(c.exhibicion.toString());
                      return bod > 0 && (ex === 0 || bod > ex * 2);
                    }).length === 0 && (
                        <div className="flex flex-col items-center justify-center py-12">
                            <div className="bg-green-100 p-3 rounded-full mb-3">
                                <Package className="h-8 w-8 text-green-600" />
                            </div>
                            <h3 className="text-lg font-medium">Inventario Optimizado</h3>
                            <p className="text-muted-foreground">No hay sugerencias de traslado pendientes.</p>
                        </div>
                      )}
                  </div>
                </CardContent>
              </Card>
              {/* Espacio para otra tarjeta operativa futura */}
            </div>
          ) : null}
        </TabsContent>

        <TabsContent value="alertas">
          {/* Reutilizamos el contenido de alertas pero mejorado visualmente si hiciera falta, 
               o simplemente mantenemos la estructura actual que ya es funcional pero dentro de tabs operativas */}
          {datos?.alertasStock && datos.alertasStock.length > 0 ? (
            <Card className="shadow-card">
              <CardHeader>
                <CardTitle className="text-destructive flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5" />
                  Productos con Stock Crítico
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Producto</TableHead>
                      <TableHead>Categoría</TableHead>
                      <TableHead className="text-right">Stock Actual</TableHead>
                      <TableHead className="text-right">Mínimo</TableHead>
                      <TableHead className="text-center">Estado</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {datos.alertasStock.map((alerta, i) => (
                      <TableRow key={i}>
                        <TableCell className="font-medium">{alerta.producto}</TableCell>
                        <TableCell>{alerta.categoria}</TableCell>
                        <TableCell className="text-right font-bold text-destructive">{alerta.actual}</TableCell>
                        <TableCell className="text-right text-muted-foreground">{alerta.minimo}</TableCell>
                        <TableCell className="text-center">{getCriticidadBadge(alerta.criticidad)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          ) : (
            <div className="flex flex-col items-center justify-center p-8 bg-muted/20 rounded-lg">
              <div className="h-12 w-12 rounded-full bg-green-100 flex items-center justify-center mb-4">
                <Package className="h-6 w-6 text-green-600" />
              </div>
              <h3 className="text-lg font-medium">Todo en orden</h3>
              <p className="text-muted-foreground">No hay alertas de stock bajo en este momento.</p>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
} 
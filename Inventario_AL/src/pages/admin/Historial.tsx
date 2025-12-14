import { useEffect, useState } from "react";
import { obtenerHistorial, type MovimientoInventario } from "@/services/historial";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, History, ArrowLeft, ArrowRight, FileText } from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

export default function Historial() {
    const [movimientos, setMovimientos] = useState<MovimientoInventario[]>([]);
    const [loading, setLoading] = useState(true);
    const [filtro, setFiltro] = useState("");
    const [fechaInicio, setFechaInicio] = useState("");
    const [fechaFin, setFechaFin] = useState("");
    const [tipo, setTipo] = useState("todos");
    const [pagina, setPagina] = useState(1);
    const [total, setTotal] = useState(0);
    const limite = 20;

    useEffect(() => {
        cargarHistorial();
    }, [pagina, filtro, fechaInicio, fechaFin, tipo]);

    const cargarHistorial = async () => {
        setLoading(true);
        try {
            const response = await obtenerHistorial({
                pagina,
                limite,
                filtro,
                fechaInicio,
                fechaFin,
                tipo: tipo === 'todos' ? '' : tipo
            });
            if (response.success) {
                setMovimientos(response.data);
                setTotal(response.total);
            }
        } catch (error) {
            console.error("Error cargando historial:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        setPagina(1); // Resetear a primera página al buscar
        cargarHistorial();
    };

    const getTipoBadge = (tipo: string) => {
        const tipoLower = tipo.toLowerCase();
        if (tipoLower.includes('entrada') || tipoLower.includes('compra') || tipoLower.includes('devolucion')) {
            return <Badge className="bg-green-100 text-green-800 border-green-200">Entrada</Badge>;
        } else if (tipoLower.includes('salida') || tipoLower.includes('venta')) {
            return <Badge className="bg-red-100 text-red-800 border-red-200">Salida</Badge>;
        } else {
            return <Badge variant="outline">{tipo}</Badge>;
        }
    };

    const totalPaginas = Math.ceil(total / limite);

    return (
        <div className="flex-1 space-y-6 p-6 bg-gradient-dashboard min-h-screen">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Historial de Movimientos</h1>
                    <p className="text-muted-foreground">
                        Registro detallado de todas las entradas y salidas de inventario
                    </p>
                </div>
            </div>

            <Card className="shadow-card">
                <CardHeader>
                    <CardTitle>Filtros y Búsqueda</CardTitle>
                    <CardDescription>Busca por producto, tipo de movimiento o referencia</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex flex-col md:flex-row gap-4">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                                id="search-historial"
                                placeholder="Buscar por producto, marca, observación..."
                                value={filtro}
                                onChange={(e) => setFiltro(e.target.value)}
                                className="pl-10"
                            />
                        </div>

                        <Select value={tipo} onValueChange={setTipo}>
                            <SelectTrigger className="w-full md:w-48">
                                <SelectValue placeholder="Tipo Movimiento" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="todos">Todos</SelectItem>
                                <SelectItem value="venta">Venta (Salida)</SelectItem>
                                <SelectItem value="compra">Compra (Entrada)</SelectItem>
                                <SelectItem value="ajuste">Ajuste</SelectItem>
                                <SelectItem value="devolucion">Devolución</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="flex flex-col md:flex-row gap-4 mt-4">
                        <div className="flex-1">
                            <label htmlFor="fecha-inicio" className="text-sm font-medium mb-1 block">Desde:</label>
                            <Input
                                id="fecha-inicio"
                                type="date"
                                value={fechaInicio}
                                onChange={(e) => setFechaInicio(e.target.value)}
                            />
                        </div>
                        <div className="flex-1">
                            <label htmlFor="fecha-fin" className="text-sm font-medium mb-1 block">Hasta:</label>
                            <Input
                                id="fecha-fin"
                                type="date"
                                value={fechaFin}
                                onChange={(e) => setFechaFin(e.target.value)}
                            />
                        </div>
                    </div>
                </CardContent>
            </Card>

            <Card className="shadow-card">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <History className="h-5 w-5" />
                        Movimientos ({total})
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="rounded-md border">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Fecha y Hora</TableHead>
                                    <TableHead>Tipo</TableHead>
                                    <TableHead>Producto</TableHead>
                                    <TableHead>Ref. Documento</TableHead>
                                    <TableHead>Bodega</TableHead>
                                    <TableHead className="text-right">Cantidad</TableHead>
                                    <TableHead className="text-right">Saldo Anterior</TableHead>
                                    <TableHead className="text-right">Saldo Actual</TableHead>
                                    <TableHead>Realizado Por</TableHead>
                                    <TableHead>Razón / Observación</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {loading ? (
                                    <TableRow>
                                        <TableCell colSpan={10} className="text-center py-8">
                                            Cargando historial...
                                        </TableCell>
                                    </TableRow>
                                ) : movimientos.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={10} className="text-center py-8 text-muted-foreground">
                                            No se encontraron movimientos
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    movimientos.map((mov) => (
                                        <TableRow key={mov.id_movimiento} className="hover:bg-muted/50">
                                            <TableCell className="whitespace-nowrap">
                                                {format(new Date(mov.fecha), "dd/MM/yyyy p", { locale: es })}
                                            </TableCell>
                                            <TableCell>{getTipoBadge(mov.tipo_movimiento)}</TableCell>
                                            <TableCell>
                                                <div className="font-medium">{mov.producto}</div>
                                                <div className="text-xs text-muted-foreground">{mov.marca} - {mov.modelo}</div>
                                            </TableCell>
                                            <TableCell>
                                                {mov.id_factura_venta ? (
                                                    <span className="flex items-center gap-1 text-blue-600">
                                                        <FileText className="h-3 w-3" />
                                                        Venta #{mov.id_factura_venta}
                                                    </span>
                                                ) : (
                                                    <span className="text-muted-foreground">-</span>
                                                )}
                                            </TableCell>
                                            <TableCell>{mov.bodega || 'N/A'}</TableCell>
                                            <TableCell className={`text-right font-medium ${mov.cantidad > 0 ? 'text-green-600' : 'text-red-600'}`}>
                                                {mov.cantidad > 0 ? '+' : ''}{mov.cantidad}
                                            </TableCell>
                                            <TableCell className="text-right text-muted-foreground">{mov.saldo_anterior}</TableCell>
                                            <TableCell className="text-right font-bold">{mov.saldo_actual}</TableCell>
                                            <TableCell>{mov.usuario}</TableCell>
                                            <TableCell className="max-w-[200px] truncate" title={mov.observaciones}>
                                                {mov.observaciones}
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </div>

                    {/* Paginación */}
                    <div className="flex items-center justify-between mt-4">
                        <div className="text-sm text-muted-foreground">
                            Página {pagina} de {totalPaginas}
                        </div>
                        <div className="flex gap-2">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setPagina(p => Math.max(1, p - 1))}
                                disabled={pagina === 1}
                            >
                                <ArrowLeft className="h-4 w-4 mr-2" />
                                Anterior
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setPagina(p => Math.min(totalPaginas, p + 1))}
                                disabled={pagina === totalPaginas}
                            >
                                Siguiente
                                <ArrowRight className="h-4 w-4 ml-2" />
                            </Button>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}

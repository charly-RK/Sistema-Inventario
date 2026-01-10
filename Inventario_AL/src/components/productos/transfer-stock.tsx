import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { ArrowRight, Warehouse, Store } from "lucide-react"
import {
    obtenerDetalleProducto,
    moverAExhibicion,
    moverABodega
} from "@/services/ubicaciones"
import ToastService from "@/services/toast"

interface TransferStockProps {
    open: boolean
    onClose: () => void
    producto: {
        id_producto: number
        nombre: string
        marca: string
        modelo: string
    } | null
    onTransferComplete: () => void
}

interface BodegaStock {
    id_bodega: number
    nombre: string
    tipo: 'bodega' | 'exhibicion'
    stock: number
}

export default function TransferStock({
    open,
    onClose,
    producto,
    onTransferComplete
}: TransferStockProps) {
    const [loading, setLoading] = useState(false)
    const [stockDetails, setStockDetails] = useState<BodegaStock[]>([])

    const [origenId, setOrigenId] = useState<string>("")
    const [destinoId, setDestinoId] = useState<string>("")
    const [cantidad, setCantidad] = useState<string>("1")

    useEffect(() => {
        if (open && producto) {
            cargarDetalle()
            setOrigenId("")
            setDestinoId("")
            setCantidad("1")
        }
    }, [open, producto])

    const cargarDetalle = async () => {
        if (!producto) return
        try {
            const resp = await obtenerDetalleProducto(producto.id_producto)
            if (resp.success && resp.data) {
                setStockDetails(resp.data)
            }
        } catch (error) {
            console.error(error)
            ToastService.error("Error al cargar detalles de stock")
        }
    }

    const getBodegaIcon = (tipo: string) => {
        return tipo === 'exhibicion' ? <Store className="w-4 h-4 mr-2" /> : <Warehouse className="w-4 h-4 mr-2" />
    }

    const handleTransferir = async () => {
        if (!producto || !origenId || !destinoId || !cantidad) {
            ToastService.warning("Complete todos los campos")
            return
        }

        const origen = stockDetails.find(b => b.id_bodega.toString() === origenId)
        const destino = stockDetails.find(b => b.id_bodega.toString() === destinoId)

        if (!origen || !destino) return

        const qty = parseInt(cantidad)
        if (qty <= 0) {
            ToastService.warning("La cantidad debe ser mayor a 0")
            return
        }
        if (qty > origen.stock) {
            ToastService.warning("Stock insuficiente en origen")
            return
        }

        setLoading(true)
        try {
            let resp;

            // Determinar la dirección del movimiento
            // Backend supports:
            // moverAExhibicion: (Bodega -> Exhibicion)
            // moverABodega: (Exhibicion -> Bodega)

            if (origen.tipo === 'bodega' && destino.tipo === 'exhibicion') {
                // Mover a Exhibicion
                resp = await moverAExhibicion(producto.id_producto, qty, origen.id_bodega)
            } else if (origen.tipo === 'exhibicion' && destino.tipo === 'bodega') {
                // Mover a Bodega
                resp = await moverABodega(producto.id_producto, qty, origen.id_bodega) // aqui id_bodega_origen es la de exhibicion
            } else {
                // Movimientos entre mismo tipo (Bodega -> Bodega o Exhibicion -> Exhibicion)
                // Actualmente el backend no tiene endpoints especificos para esto, pero podria usarse redistribuir o un endpoint generico.
                // Por ahora, bloquearemos visualmente o mostraremos error.
                ToastService.error("Solo se permiten movimientos entre Bodega y Exhibición")
                setLoading(false)
                return
            }

            if (resp.success) {
                ToastService.success("Transferencia realizada")
                onTransferComplete()
                onClose()
            } else {
                ToastService.error(resp.message || "Error en transferencia")
            }
        } catch (error) {
            console.error(error)
            ToastService.error("Error al realizar transferencia")
        } finally {
            setLoading(false)
        }
    }

    if (!producto) return null

    // Filtrar posibles destinos basado en el origen seleccionado
    const destinosPosibles = stockDetails.filter(b => {
        if (!origenId) return false
        const origen = stockDetails.find(o => o.id_bodega.toString() === origenId)
        if (!origen) return false

        // Regla simple: Solo permitir movimiento a tipo opuesto
        return b.tipo !== origen.tipo
    })

    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Transferir Stock</DialogTitle>
                    <DialogDescription>
                        {producto.nombre} - {producto.marca} {producto.modelo}
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-4 py-4">
                    <div className="grid grid-cols-2 gap-4 items-end">
                        <div className="space-y-2">
                            <Label>Origen</Label>
                            <Select value={origenId} onValueChange={(val) => {
                                setOrigenId(val)
                                setDestinoId("") // reset destino
                            }}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Seleccione origen" />
                                </SelectTrigger>
                                <SelectContent>
                                    {stockDetails.filter(b => b.stock > 0).map(b => (
                                        <SelectItem key={b.id_bodega} value={b.id_bodega.toString()}>
                                            <div className="flex items-center">
                                                {getBodegaIcon(b.tipo)}
                                                {b.nombre} ({b.stock})
                                            </div>
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="flex justify-center pb-2">
                            <ArrowRight className="text-muted-foreground" />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label>Destino</Label>
                        <Select value={destinoId} onValueChange={setDestinoId} disabled={!origenId}>
                            <SelectTrigger>
                                <SelectValue placeholder="Seleccione destino" />
                            </SelectTrigger>
                            <SelectContent>
                                {destinosPosibles.map(b => (
                                    <SelectItem key={b.id_bodega} value={b.id_bodega.toString()}>
                                        <div className="flex items-center">
                                            {getBodegaIcon(b.tipo)}
                                            {b.nombre} {b.stock > 0 ? `(${b.stock})` : ''}
                                        </div>
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-2">
                        <Label>Cantidad</Label>
                        <Input
                            id="cantidad-transfer"
                            type="number"
                            min="1"
                            value={cantidad}
                            onChange={(e) => setCantidad(e.target.value)}
                        />
                        {origenId && (
                            <p className="text-xs text-muted-foreground text-right">
                                Máximo: {stockDetails.find(b => b.id_bodega.toString() === origenId)?.stock || 0}
                            </p>
                        )}
                    </div>
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={onClose}>Cancelar</Button>
                    <Button onClick={handleTransferir} disabled={loading || !origenId || !destinoId}>
                        {loading ? "Transfiriendo..." : "Confirmar Transferencia"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}

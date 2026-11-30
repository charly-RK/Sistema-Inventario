import { useState } from "react";
import { ShoppingCart, Store } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Compras from "./Compras"; 
import Ventas from "./Ventas";   

export default function Facturas() {
  const [activeTab, setActiveTab] = useState("compras");

  return (
    <div className="flex-1 space-y-6 p-6 bg-gradient-dashboard min-h-screen">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Gestión de Facturas</h1>
          <p className="text-muted-foreground">
            Administra las facturas de compra a proveedores y ventas a clientes
          </p>
        </div>
      </div>

      {/* Pestañas de Navegación */}
      <Card>
        <CardContent className="p-4">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="compras" className="flex items-center gap-2">
                <ShoppingCart className="w-4 h-4" />
                Facturas de Compra
              </TabsTrigger>
              <TabsTrigger value="ventas" className="flex items-center gap-2">
                <Store className="w-4 h-4" />
                Facturas de Venta
              </TabsTrigger>
            </TabsList>

            {/* Contenido de Compras */}
            <TabsContent value="compras" className="mt-6">
              <Compras />
            </TabsContent>

            {/* Contenido de Ventas */}
            <TabsContent value="ventas" className="mt-6">
              <Ventas />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
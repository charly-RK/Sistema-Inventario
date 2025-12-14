import { useState } from "react"
import { 
  LayoutDashboard, 
  Package, 
  Warehouse, 
  Truck, 
  Users, 
  History,
  Bell,
  Settings,
  ChevronDown,
  ShoppingCart,
  TrendingUp,
  FileText,
  AlertTriangle
} from "lucide-react"
import { NavLink, useLocation } from "react-router-dom"

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"

import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

const mainItems = [
  { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard },
  { title: "Inventario", url: "/inventario", icon: Warehouse },
  { title: "Productos", url: "/productos", icon: Package },
  { title: "Proveedores", url: "/proveedores", icon: Truck },
  { title: "Facturas", url: "/facturas", icon: FileText },
  { title: "Usuarios", url: "/usuarios", icon: Users },
  { title: "Historial", url: "/historial", icon: History },
  { title: "Notificaciones", url: "/notificaciones", icon: Bell },
  { title: "Configuración", url: "/configuracion", icon: Settings },
]

const reportItems = [
  { title: "Ventas", url: "/reportes/ventas", icon: TrendingUp },
  { title: "Stock Bajo", url: "/reportes/stock-bajo", icon: AlertTriangle },
  { title: "Movimientos", url: "/reportes/movimientos", icon: ShoppingCart },
]

export function AppSidebar() {
  const { state } = useSidebar()
  const location = useLocation()
  const currentPath = location.pathname
  const [reportsOpen, setReportsOpen] = useState(false)

  const isCollapsed = state === "collapsed"
  const isActive = (path: string) => currentPath === path
  const getNavCls = ({ isActive }: { isActive: boolean }) =>
    isActive 
      ? "bg-primary text-card-foreground hover:bg-primary/90"
    : "text-foreground hover:bg-primary/20 hover:text-primary"

  return (
    <Sidebar
      collapsible="icon"
    >
      <SidebarContent className="bg-gradient-dashboard">
        {/* Logo */}
        <div className="p-4 border-b border-sidebar-border">
          {!isCollapsed ? (
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-gradient-primary rounded-lg flex items-center justify-center">
                <Package className="h-5 w-5 text-white" />
              </div>
              <div>
                <h1 className="font-bold text-lg text-sidebar-foreground">Almacenes H</h1>
                <p className="text-sm text-sidebar-foreground/70">Gestión de Inventario</p>
              </div>
            </div>
          ) : (
            <div className="w-8 h-8 bg-gradient-primary rounded-lg flex items-center justify-center mx-auto">
              <Package className="h-5 w-5 text-white" />
            </div>
          )}
        </div>

        {/* Main Navigation */}
        <SidebarGroup>
          <SidebarGroupLabel className="text-muted-foreground uppercase text-xs font-semibold tracking-wide">
    {!isCollapsed && "Navegación Principal"}
  </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
  {mainItems.map((item) => (
            <SidebarMenuItem key={item.title}>
              <TooltipProvider>
                {isCollapsed ? ( 
                  <Tooltip delayDuration={0}>
                    <TooltipTrigger asChild>
                      <SidebarMenuButton asChild>
                        <NavLink to={item.url} end className={getNavCls}>
                          <item.icon className="h-4 w-4" />
                        </NavLink>
                      </SidebarMenuButton>
                    </TooltipTrigger>
                    <TooltipContent side="right" align="center">
                      {item.title}
                    </TooltipContent>
                  </Tooltip>
                ) : (
                  <SidebarMenuButton asChild>
                    <NavLink to={item.url} end className={getNavCls}>
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </NavLink>
                  </SidebarMenuButton>
                )}
              </TooltipProvider>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>

          </SidebarGroupContent>
        </SidebarGroup>

        {/* Reports Section */}
        {!isCollapsed && (
          <SidebarGroup>
            <Collapsible open={reportsOpen} onOpenChange={setReportsOpen}>
              <CollapsibleTrigger asChild>
                <SidebarGroupLabel className="text-muted-foreground uppercase text-xs font-semibold tracking-wide cursor-pointer hover:text-primary flex items-center justify-between">
                  Reportes
                  <ChevronDown className={`h-4 w-4 transition-transform ${reportsOpen ? 'rotate-180' : ''}`} />
                </SidebarGroupLabel>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <SidebarGroupContent>
                  <SidebarMenu>
                    {reportItems.map((item) => (
                      <SidebarMenuItem key={item.title}>
                        <SidebarMenuButton asChild>
                          <NavLink to={item.url} className={getNavCls}>
                            <item.icon className="h-4 w-4" />
                            <span>{item.title}</span>
                          </NavLink>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    ))}
                  </SidebarMenu>
                </SidebarGroupContent>
              </CollapsibleContent>
            </Collapsible>
          </SidebarGroup>
        )}
      </SidebarContent>
    </Sidebar>
  )
}
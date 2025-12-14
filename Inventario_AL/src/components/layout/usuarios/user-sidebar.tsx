import { useState } from "react"
import { 
  Package, 
  ShoppingCart,
  Search,
  Menu,
  X
} from "lucide-react"
import { NavLink, useLocation } from "react-router-dom"
import { useCarrito } from '@/context/CarritoContext'
import { CartDrawer } from "@/components/carrito/CartDrawer"

import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

const navItems = [
  { title: "Inicio", url: "/" },
  { title: "Productos", url: "/productos" },
  { title: "Ofertas", url: "/ofertas" },
  { title: "Categorías", url: "/categorias" },
  { title: "Contacto", url: "/contacto" },
]

export function UserNavbar() {
  const location = useLocation()
  const currentPath = location.pathname
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [isCartOpen, setIsCartOpen] = useState(false)
  const { totalItems } = useCarrito()

  const isActive = (path: string) => currentPath === path
  const getNavCls = (path: string) => 
    isActive(path) 
      ? "text-primary font-semibold border-b-2 border-primary"
      : "text-foreground hover:text-primary transition-colors"

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    console.log("Buscando:", searchQuery)
  }

  return (
    <>
      <nav className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo y Menú móvil */}
            <div className="flex items-center">
              {/* Botón menú móvil */}
              <button
                className="md:hidden p-2 rounded-md text-gray-600 hover:text-primary hover:bg-gray-100"
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              >
                {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>

              {/* Logo */}
              <NavLink to="/" className="flex items-center space-x-3 ml-2 md:ml-0">
                <div className="w-8 h-8 bg-gradient-primary rounded-lg flex items-center justify-center">
                  <Package className="h-5 w-5 text-white" />
                </div>
                <div className="hidden sm:block">
                  <h1 className="font-bold text-lg text-gray-900">Almacenes H</h1>
                  <p className="text-sm text-gray-500">Tienda Online</p>
                </div>
              </NavLink>
            </div>

            {/* Navegación Desktop */}
            <div className="hidden md:flex items-center space-x-8">
              {navItems.map((item) => (
                <NavLink
                  key={item.title}
                  to={item.url}
                  className={`py-2 px-1 ${getNavCls(item.url)}`}
                >
                  {item.title}
                </NavLink>
              ))}
            </div>

            {/* Búsqueda y Carrito */}
            <div className="flex items-center space-x-4">
              {/* Barra de búsqueda */}
              <form onSubmit={handleSearch} className="hidden sm:flex items-center">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Buscar productos..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent w-64"
                  />
                </div>
              </form>

              {/* Icono de búsqueda móvil */}
              <button className="sm:hidden p-2 text-gray-600 hover:text-primary">
                <Search className="h-5 w-5" />
              </button>

              {/* Carrito de compras */}
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      onClick={() => setIsCartOpen(true)}
                      className="relative p-2 text-gray-600 hover:text-primary transition-colors"
                    >
                      <ShoppingCart className="h-6 w-6" />
                      {totalItems > 0 && (
                        <span className="absolute -top-1 -right-1 bg-primary text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                          {totalItems}
                        </span>
                      )}
                    </button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Ver carrito</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
          </div>

          {/* Menú móvil */}
          {isMobileMenuOpen && (
            <div className="md:hidden border-t border-gray-200 py-4">
              {/* Búsqueda móvil */}
              <form onSubmit={handleSearch} className="px-2 mb-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Buscar productos..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                </div>
              </form>

              {/* Navegación móvil */}
              <div className="flex flex-col space-y-2">
                {navItems.map((item) => (
                  <NavLink
                    key={item.title}
                    to={item.url}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={`py-3 px-4 rounded-lg ${getNavCls(item.url)} ${
                      isActive(item.url) 
                        ? "bg-primary/10 text-primary" 
                        : "hover:bg-gray-100"
                    }`}
                  >
                    {item.title}
                  </NavLink>
                ))}
              </div>
            </div>
          )}
        </div>
      </nav>

      {/* Drawer del carrito */}
      <CartDrawer open={isCartOpen} onOpenChange={setIsCartOpen} />
    </>
  )
}

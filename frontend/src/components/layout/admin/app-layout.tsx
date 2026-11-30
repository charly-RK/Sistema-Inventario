import { SidebarProvider } from "@/components/ui/sidebar"
import { ThemeProvider } from "@/components/ui/theme-provider"
import { AppSidebar } from "@/components/layout/admin/app-sidebar"
import { Header } from "@/components/layout/admin/header"
import { useLocation, Outlet } from "react-router-dom"
import { ToastContainer } from "react-toastify"

interface AppLayoutProps {
  children?: React.ReactNode
}

export function AppLayout({ children }: AppLayoutProps) {
  const location = useLocation()
  const noSidebarRoutes = ["/", "/auth/register"] 

  const showSidebar = !noSidebarRoutes.includes(location.pathname)

  return (
    <ThemeProvider defaultTheme="light" storageKey="RK">
      <SidebarProvider>
        <div className="min-h-screen flex w-full bg-background">
          {showSidebar && <AppSidebar />}
          <div className="flex-1 flex flex-col overflow-hidden">
            {showSidebar && <Header />}
            <main className="flex-1 overflow-y-auto">
              <Outlet /> 
            </main>
          </div>
          <ToastContainer />
        </div>
      </SidebarProvider>
    </ThemeProvider>
  )
}



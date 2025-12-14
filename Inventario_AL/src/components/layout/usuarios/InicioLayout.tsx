import { Outlet } from "react-router-dom";
import { UserNavbar } from "@/components/layout/usuarios/user-sidebar";

export const InicioLayout = () => {
  return (
    <div>
      <UserNavbar /> {/* Navbar distinto */}
      <main>
        <Outlet />
      </main>
    </div>
  );
};

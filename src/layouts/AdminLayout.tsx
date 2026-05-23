import { useState } from "react";
import { Outlet, Link, useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { 
  LayoutDashboard, 
  Package, 
  Users, 
  ShoppingCart, 
  LogOut, 
  Menu, 
  X, 
  Truck, 
  ChevronDown, 
  ChevronRight,
  BarChart3,
  CalendarDays,
  ShoppingBag,
  Truck as LogisticsIcon,
  Headset,
  Coins
} from "lucide-react";

interface NavItem {
  label: string;
  path?: string;
  icon: any;
  children?: { label: string; path: string; icon: any }[];
}

const navItems: NavItem[] = [
  { label: "Dashboard", path: "/admin", icon: LayoutDashboard },
  { label: "Layanan", path: "/admin/services", icon: Package },
  { label: "Customer", path: "/admin/customers", icon: Users },
  { label: "Order", path: "/admin/orders", icon: ShoppingCart },
  { 
    label: "SCM", 
    icon: Truck,
    children: [
      { label: "Service Resources", path: "/admin/scm/resources", icon: Package },
      { label: "Procurement", path: "/admin/scm/procurement", icon: ShoppingBag },
      { label: "Logistics", path: "/admin/scm/logistics", icon: LogisticsIcon },
      { label: "Planning", path: "/admin/scm/planning", icon: CalendarDays },
      { label: "Analysis", path: "/admin/scm/analysis", icon: BarChart3 },
      { label: "Profit", path: "/admin/scm/profit", icon: Coins },
    ]
  },
  {
    label: "HR",
    icon: Users,
    children: [
      { label: "Employees", path: "/admin/hr/employees", icon: Users },
      { label: "Task Assignment", path: "/admin/hr/tasks", icon: CalendarDays },
      { label: "Workload", path: "/admin/hr/workload", icon: BarChart3 },
    ]
  }
];

export function AdminLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [openMenus, setOpenMenus] = useState<Record<string, boolean>>({
    SCM: location.pathname.startsWith("/admin/scm"),
    HR: location.pathname.startsWith("/admin/hr"),
  });

  const handleLogout = () => {
    localStorage.removeItem("admin_auth");
    navigate("/");
  };

  const toggleMenu = (label: string) => {
    setOpenMenus((prev) => ({ ...prev, [label]: !prev[label] }));
  };

  const isActive = (path: string) => location.pathname === path;
  const isParentActive = (item: NavItem) => {
    if (item.path) return isActive(item.path);
    if (item.children) return item.children.some(child => isActive(child.path));
    return false;
  };

  return (
    <div className="min-h-screen flex bg-background">
      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 glass flex flex-col transition-transform md:relative md:translate-x-0 ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex h-16 items-center justify-between px-6 border-b border-border/50">
          <Link to="/admin" className="font-heading text-lg font-bold">
            <span className="gradient-text">Digi</span>Studio
          </Link>
          <button className="md:hidden text-foreground" onClick={() => setSidebarOpen(false)}>
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            if (item.children) {
              const isOpen = !!openMenus[item.label];
              return (
                <div key={item.label} className="space-y-1">
                  <button
                    onClick={() => toggleMenu(item.label)}
                    className={`w-full flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                      isParentActive(item)
                        ? "bg-primary/10 text-primary"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <item.icon className="h-4 w-4" />
                      {item.label}
                    </div>
                    {isOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                  </button>
                  
                  {isOpen && (
                    <div className="ml-4 pl-4 border-l border-border/50 space-y-1 mt-1">
                      {item.children.map((child) => (
                        <Link
                          key={child.path}
                          to={child.path}
                          onClick={() => setSidebarOpen(false)}
                          className={`flex items-center gap-3 rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
                            isActive(child.path)
                              ? "text-primary"
                              : "text-muted-foreground hover:text-foreground"
                          }`}
                        >
                          <child.icon className="h-3.5 w-3.5" />
                          {child.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            }

            return (
              <Link
                key={item.path}
                to={item.path!}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive(item.path!)
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-border/50">
          <Button variant="ghost" className="w-full justify-start text-muted-foreground" onClick={handleLogout}>
            <LogOut className="mr-2 h-4 w-4" /> Logout
          </Button>
        </div>
      </aside>

      {/* Overlay */}
      {sidebarOpen && <div className="fixed inset-0 z-40 bg-background/60 md:hidden" onClick={() => setSidebarOpen(false)} />}

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="flex h-16 items-center gap-4 border-b border-border/50 px-4 md:px-6">
          <button className="md:hidden text-foreground" onClick={() => setSidebarOpen(true)}>
            <Menu size={20} />
          </button>
          <h2 className="font-heading font-semibold text-sm">
            {location.pathname.includes("/scm/") 
              ? `SCM / ${location.pathname.split("/").pop()?.replace("-", " ")}`.toUpperCase() 
              : location.pathname.includes("/hr/") 
              ? `HR / ${location.pathname.split("/").pop()?.replace("-", " ")}`.toUpperCase() 
              : "Admin Dashboard"}
          </h2>
        </header>
        <main className="flex-1 p-4 md:p-6 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

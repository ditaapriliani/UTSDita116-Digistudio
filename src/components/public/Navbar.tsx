import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Menu, X } from "lucide-react";

const navLinks = [
  { label: "Home", path: "/" },
  { label: "Layanan", path: "/services" },
  { label: "Konsultasi", path: "/contact" },
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const location = useLocation();

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link to="/" className="font-heading text-xl font-bold tracking-tight">
          <span className="gradient-text">Digi</span>
          <span className="text-foreground">Studio</span>
        </Link>

        {/* Desktop */}
        <div className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className={`text-sm font-medium transition-colors hover:text-primary ${
                location.pathname === link.path ? "text-primary" : "text-muted-foreground"
              }`}
            >
              {link.label}
            </Link>
          ))}
          <div className="flex gap-3">
            <Link to="/order">
              <Button variant="hero" size="sm">Request Penawaran</Button>
            </Link>
            <Link to="/admin/login">
              <Button variant="outline" size="sm">Admin Login</Button>
            </Link>
          </div>
        </div>

        {/* Mobile */}
        <button className="md:hidden text-foreground" onClick={() => setOpen(!open)}>
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {open && (
        <div className="md:hidden glass border-t border-border/50 px-4 pb-4">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              onClick={() => setOpen(false)}
              className="block py-3 text-sm font-medium text-muted-foreground hover:text-primary"
            >
              {link.label}
            </Link>
          ))}
          <Link to="/order" onClick={() => setOpen(false)}>
            <Button variant="hero" size="sm" className="mt-2 w-full">Request Penawaran</Button>
          </Link>
          <Link to="/admin/login" onClick={() => setOpen(false)}>
            <Button variant="outline" size="sm" className="mt-2 w-full">Admin Login</Button>
          </Link>
        </div>
      )}
    </nav>
  );
}

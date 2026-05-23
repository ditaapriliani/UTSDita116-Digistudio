import { Link } from "react-router-dom";

export function Footer() {
  return (
    <footer className="border-t border-border/50 bg-card/30">
      <div className="container mx-auto px-4 py-12">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <h3 className="font-heading text-lg font-bold mb-3">
              <span className="gradient-text">Digi</span>Studio
            </h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Partner digital terpercaya untuk membangun kehadiran online bisnis Anda.
            </p>
          </div>
          <div>
            <h4 className="font-heading font-semibold mb-3 text-sm">Layanan</h4>
            <div className="space-y-2">
              <Link to="/services" className="block text-sm text-muted-foreground hover:text-primary transition-colors">Website Development</Link>
              <Link to="/services" className="block text-sm text-muted-foreground hover:text-primary transition-colors">Desain Logo</Link>
              <Link to="/services" className="block text-sm text-muted-foreground hover:text-primary transition-colors">Branding Service</Link>
              <Link to="/services" className="block text-sm text-muted-foreground hover:text-primary transition-colors">Maintenance IT</Link>
              <Link to="/services" className="block text-sm text-muted-foreground hover:text-primary transition-colors">UI/UX Design</Link>
              <Link to="/services" className="block text-sm text-muted-foreground hover:text-primary transition-colors">Mobile App Development</Link>
            </div>
          </div>
          <div>
            <h4 className="font-heading font-semibold mb-3 text-sm">Kontak</h4>
            <div className="space-y-2 text-sm text-muted-foreground">
              <p>hello@digistudio.id</p>
              <p>+62 821 2074 9529</p>
              <p>Malang, Indonesia</p>
            </div>
          </div>
        </div>
        <div className="mt-10 border-t border-border/50 pt-6 text-center text-xs text-muted-foreground">
          © 2026 DigiStudio. All rights reserved.
        </div>
      </div>
    </footer>
  );
}

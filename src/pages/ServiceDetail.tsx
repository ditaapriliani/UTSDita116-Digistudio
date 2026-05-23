import { useParams, Link } from "react-router-dom";
import { useServices } from "@/hooks/useServices";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import { sql } from "@/lib/neonClient";
import { services as staticServices } from "@/data/services";
import { Globe, Palette, Sparkles, Shield, Layout, Smartphone, Check, ArrowLeft } from "lucide-react";

const iconMap: Record<string, React.ElementType> = {
  Globe, Palette, Sparkles, Shield, Layout, Smartphone,
};

export default function ServiceDetail() {
  const { id } = useParams();
  const [service, setService] = useState(null);

  useEffect(() => {
    if (id) fetchDetail();
  }, [id]);

  async function fetchDetail() {
    try {
      const data = await sql`SELECT * FROM services WHERE id = ${id}`;
      if (data && data.length > 0) {
        const item = data[0];
        // 🔥 pakai slug untuk ambil static
        const staticData = staticServices.find(
          (s) => s.id === item.slug
        );

        setService({
          id: item.id,
          title: item.name,
          description: item.long_description,
          shortDesc: item.short_description,
          price: item.price,
          duration: item.duration,
          category: item.category,

          icon: staticData?.icon || "Globe",
          features: staticData?.features || []
        });
      }
    } catch (err) {
      console.error(err);
    }
  }

  if (!service) {
    return (
      <div className="py-20 text-center">
        <p className="text-muted-foreground">Layanan tidak ditemukan.</p>
        <Link to="/services"><Button variant="link">Kembali ke Layanan</Button></Link>
      </div>
    );
  }

  const Icon = iconMap[service.icon] || Globe;

  return (
    <section className="py-20">
      <div className="container mx-auto px-4 max-w-3xl">
        <Link to="/services" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary mb-8 transition-colors">
          <ArrowLeft className="h-4 w-4" /> Kembali ke Layanan
        </Link>

        <div className="glass rounded-2xl p-8 md:p-12">
          <div className="inline-flex h-14 w-14 items-center justify-center rounded-xl bg-primary/10 mb-6">
            <Icon className="h-7 w-7 text-primary" />
          </div>
          <span className="text-xs font-medium text-primary bg-primary/10 rounded-full px-3 py-1 ml-4">{service.category}</span>

          <h1 className="font-heading text-3xl font-bold mt-4 mb-3">{service.title}</h1>
          <p className="text-muted-foreground leading-relaxed mb-6">{service.description}</p>

          <div className="flex gap-6 mb-8">
            <div>
              <p className="text-xs text-muted-foreground">Harga</p>
              <p className="font-heading font-bold text-primary">{service.price}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Durasi</p>
              <p className="font-heading font-bold">{service.duration}</p>
            </div>
          </div>

          <h3 className="font-heading font-semibold mb-4">Fitur Termasuk</h3>
          <ul className="space-y-3 mb-8">
            {service.features.map((f) => (
              <li key={f} className="flex items-center gap-3 text-sm text-muted-foreground">
                <Check className="h-4 w-4 text-primary shrink-0" /> {f}
              </li>
            ))}
          </ul>

          <Link to={`/order?service=${service.id}`}>
            <Button variant="hero" size="lg" className="w-full">Order Layanan Ini</Button>
          </Link>
        </div>
      </div>
    </section>
  );
}

import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ServiceCard } from "@/components/public/ServiceCard";
import { TestimonialCard } from "@/components/public/TestimonialCard";
import { testimonials } from "@/data/services";
import { useServices } from "@/hooks/useServices";
import { ArrowRight, Zap, Users, Award } from "lucide-react";

const stats = [
  { icon: Zap, label: "Proyek Selesai", value: "150+" },
  { icon: Users, label: "Klien Puas", value: "80+" },
  { icon: Award, label: "Tahun Pengalaman", value: "5+" },
];

export default function Index() {
  const { services } = useServices();
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden py-24 md:py-32">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,hsl(239_84%_67%/0.12),transparent_60%)]" />
        <div className="container mx-auto px-4 relative">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 text-xs font-medium text-primary mb-6">
              <Zap className="h-3 w-3" /> Digital Agency Terpercaya
            </div>
            <h1 className="font-heading text-4xl md:text-6xl font-bold leading-tight mb-6">
              Bangun Kehadiran
              <br />
              <span className="gradient-text">Digital Bisnis</span> Anda
            </h1>
            <p className="text-lg text-muted-foreground mb-8 max-w-xl mx-auto leading-relaxed">
              Solusi digital lengkap untuk website, branding, desain logo, dan maintenance IT. Kami membantu bisnis Anda tumbuh di era digital.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/services">
                <Button variant="hero" size="lg" className="w-full sm:w-auto">
                  Lihat Layanan <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link to="/contact">
                <Button variant="hero-outline" size="lg" className="w-full sm:w-auto">
                  Hubungi Kami
                </Button>
              </Link>
            </div>
          </div>

          {/* Stats */}
          <div className="mt-20 grid grid-cols-3 gap-4 max-w-lg mx-auto">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <stat.icon className="h-5 w-5 text-primary mx-auto mb-2" />
                <p className="font-heading text-2xl font-bold">{stat.value}</p>
                <p className="text-xs text-muted-foreground">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Services Grid */}
      <section className="py-20 bg-card/20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="font-heading text-3xl font-bold mb-3">Layanan Kami</h2>
            <p className="text-muted-foreground max-w-md mx-auto">Solusi digital komprehensif untuk setiap kebutuhan bisnis Anda.</p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service) => (
              <ServiceCard key={service.id} service={service} />
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="font-heading text-3xl font-bold mb-3">Apa Kata Klien Kami</h2>
            <p className="text-muted-foreground">Kepuasan klien adalah prioritas utama kami.</p>
          </div>
          <div className="grid gap-6 md:grid-cols-3 max-w-4xl mx-auto">
            {testimonials.map((t) => (
              <TestimonialCard key={t.id} {...t} />
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-card/20">
        <div className="container mx-auto px-4 text-center">
          <div className="glass rounded-2xl p-10 md:p-16 max-w-2xl mx-auto border-primary/20">
            <h2 className="font-heading text-3xl font-bold mb-4">Siap Memulai Proyek?</h2>
            <p className="text-muted-foreground mb-8">Hubungi kami untuk konsultasi gratis dan dapatkan penawaran terbaik.</p>
            <Link to="/order">
              <Button variant="hero" size="lg">
                Request Penawaran <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

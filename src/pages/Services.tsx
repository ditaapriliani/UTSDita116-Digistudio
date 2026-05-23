import { ServiceCard } from "@/components/public/ServiceCard";
import { useServices } from "@/hooks/useServices";
import { sql } from "@/lib/neonClient";
import { useEffect, useState } from "react";

export default function Services() {
  const { services, isLoading } = useServices();


  return (
    <section className="py-20">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h1 className="font-heading text-4xl font-bold mb-3">Layanan Digital Kami</h1>
          <p className="text-muted-foreground max-w-lg mx-auto">
            Pilih layanan yang sesuai dengan kebutuhan bisnis Anda. Semua dikerjakan oleh tim profesional.
          </p>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((s) => (
            <ServiceCard key={s.id} service={s} />
          ))}
        </div>
      </div>
    </section>
  );
}

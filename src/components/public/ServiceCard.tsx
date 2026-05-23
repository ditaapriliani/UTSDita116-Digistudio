import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Globe, Palette, Sparkles, Shield, Layout, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Service } from "@/data/services";
import { getFileUrl } from "@/lib/minio";

const iconMap: Record<string, React.ElementType> = {
  Globe, Palette, Sparkles, Shield, Layout, Smartphone,
};

export function ServiceCard({ service }: { service: Service }) {
  const Icon = iconMap[service.icon] || Globe;
  const [imageUrl, setImageUrl] = useState<string | null>(null);

  useEffect(() => {
    if (service.imagePath) {
      getFileUrl(service.imagePath).then(setImageUrl).catch(console.error);
    }
  }, [service.imagePath]);

  return (
    <div className="group glass rounded-xl overflow-hidden transition-all hover:border-primary/30 hover:shadow-[0_0_30px_hsl(239_84%_67%/0.1)] flex flex-col h-full">
      {/* Cover Image */}
      {imageUrl ? (
        <div className="w-full h-48 bg-muted relative">
          <img src={imageUrl} alt={service.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
          <div className="absolute -bottom-6 left-6 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-white shadow-lg border border-primary/10">
            <Icon className="h-6 w-6 text-primary" />
          </div>
        </div>
      ) : (
        <div className="p-6 pb-0">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
            <Icon className="h-6 w-6 text-primary" />
          </div>
        </div>
      )}

      <div className={`p-6 flex-1 flex flex-col ${imageUrl ? 'pt-10' : 'pt-4'}`}>
        <h3 className="font-heading text-lg font-semibold mb-2">{service.title}</h3>
        <p className="text-sm text-muted-foreground mb-4 leading-relaxed flex-1">{service.shortDesc}</p>
        <div className="flex items-center justify-between mb-4 mt-auto">
          <span className="text-sm font-semibold text-primary">{service.price}</span>
          <span className="text-xs text-muted-foreground">{service.duration}</span>
        </div>
        <Link to={`/services/${service.id}`} className="mt-auto">
          <Button variant="hero-outline" size="sm" className="w-full">Lihat Detail</Button>
        </Link>
      </div>
    </div>
  );
}

import { useState, useEffect } from "react";
import { type Service } from "@/data/services";
import { sql } from "@/lib/neonClient";

export function useServices() {
  const [services, setServices] = useState<Service[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        setIsLoading(true);
        const data = await sql`SELECT * FROM services ORDER BY created_at DESC`;
        const mapped = data.map((item: any) => ({
          id: item.id,
          title: item.name,
          description: item.long_description,
          shortDesc: item.short_description,
          price: item.price,
          duration: item.duration,
          category: item.category,
          imagePath: item.image_path || undefined,
          icon: "Globe",
          features: []
        }));
        setServices(mapped);
      } catch (err) {
        console.error("Failed to load services from DB:", err);
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, []);

  return { services, isLoading };
}

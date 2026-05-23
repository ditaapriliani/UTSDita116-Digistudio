import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Send } from "lucide-react";
import { useServices } from "@/hooks/useServices";
import { sql } from "@/lib/neonClient";

export default function OrderForm() {
  const [searchParams] = useSearchParams();
  const defaultService = searchParams.get("service") || "";
  const { services } = useServices();

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    company: "",
    service: defaultService,
    message: "",
  });

  useEffect(() => {
    if (defaultService) {
      setForm((prev) => ({ ...prev, service: defaultService }));
    }
  }, [defaultService]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.name || !form.email || !form.service) {
      toast.error("Mohon lengkapi field yang wajib diisi.");
      return;
    }

    const selectedService = services.find(
      (s) => s.id === form.service
    );

    try {
      // ✅ 1. INSERT KE CUSTOMERS
      await sql`
        INSERT INTO customers (name, email, phone, company)
        VALUES (${form.name}, ${form.email}, ${form.phone}, ${form.company})
      `;

      // ✅ 2. INSERT KE ORDERS
      const orderCode = `ORD${Date.now()}`;
      await sql`
        INSERT INTO orders (order_code, customer, service, total, status, notes)
        VALUES (${orderCode}, ${form.name}, ${selectedService?.title || ""}, 0, 'pending', ${form.message})
      `;

      toast.success("Berhasil!");
      setForm({
        name: "",
        email: "",
        phone: "",
        company: "",
        service: "",
        message: "",
      });
    } catch (err) {
      console.error(err);
      toast.error("Gagal kirim data");
    }
  };

  return (
    <section className="py-20">
      <div className="container mx-auto px-4 max-w-2xl">
        <div className="text-center mb-10">
          <h1 className="font-heading text-3xl font-bold mb-3">
            Request Penawaran
          </h1>
          <p className="text-muted-foreground">
            Isi form di bawah dan tim kami akan menghubungi Anda.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="glass rounded-2xl p-8 space-y-5"
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="text-sm font-medium mb-1.5 block">
                Nama *
              </label>
              <Input
                placeholder="Nama lengkap"
                value={form.name}
                onChange={(e) =>
                  setForm({ ...form, name: e.target.value })
                }
              />
            </div>

            <div>
              <label className="text-sm font-medium mb-1.5 block">
                Email *
              </label>
              <Input
                type="email"
                placeholder="email@company.com"
                value={form.email}
                onChange={(e) =>
                  setForm({ ...form, email: e.target.value })
                }
              />
            </div>

            <div>
              <label className="text-sm font-medium mb-1.5 block">
                Telepon
              </label>
              <Input
                placeholder="+62 812 xxxx xxxx"
                value={form.phone}
                onChange={(e) =>
                  setForm({ ...form, phone: e.target.value })
                }
              />
            </div>

            <div>
              <label className="text-sm font-medium mb-1.5 block">
                Perusahaan
              </label>
              <Input
                placeholder="Nama perusahaan"
                value={form.company}
                onChange={(e) =>
                  setForm({ ...form, company: e.target.value })
                }
              />
            </div>
          </div>

          <div>
            <label className="text-sm font-medium mb-1.5 block">
              Layanan *
            </label>
            <select
              value={form.service}
              onChange={(e) =>
                setForm({ ...form, service: e.target.value })
              }
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            >
              <option value="">Pilih layanan...</option>
              {services.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-sm font-medium mb-1.5 block">
              Detail Kebutuhan
            </label>
            <Textarea
              placeholder="Ceritakan kebutuhan proyek Anda..."
              rows={4}
              value={form.message}
              onChange={(e) =>
                setForm({ ...form, message: e.target.value })
              }
            />
          </div>

          <Button type="submit" variant="hero" size="lg" className="w-full">
            <Send className="mr-2 h-4 w-4" /> Kirim Permintaan
          </Button>
        </form>
      </div>
    </section>
  );
}
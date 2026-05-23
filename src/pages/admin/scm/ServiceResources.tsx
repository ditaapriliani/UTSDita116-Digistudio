import { useEffect, useState } from "react";
import { sql } from "@/lib/neonClient";
// import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, X, Check, Laptop, Cloud, Wrench, Globe } from "lucide-react";

interface ServiceResource {
  id: string;
  serviceName: string;
  resourceName: string;
  type: "Cloud" | "Software" | "Tool";
  provider: string;
  monthlyCost: number;
}

export default function ServiceResources() {
  const [list, setList] = useState<ServiceResource[]>([]);
  const [editing, setEditing] = useState<any>(null);
  const [services, setServices] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    loadData();
    loadServices(); // ⬅️ TAMBAH INI
  }, []);

  const loadData = async () => {
    try {
      const data = await sql`
        SELECT sr.id, sr.resource_name, sr.type, sr.provider, sr.cost, s.name as "serviceName"
        FROM service_resources sr
        LEFT JOIN services s ON sr.service_id = s.id::text
      `;
      if (data) {
        const mapped = data.map((item: any) => ({
          id: item.id,
          serviceName: item.serviceName,
          resourceName: item.resource_name,
          type: item.type,
          provider: item.provider,
          monthlyCost: item.cost || 0,
        }));
        setList(mapped);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const loadServices = async () => {
    try {
      const data = await sql`SELECT * FROM services`;
      if (data) setServices(data);
    } catch (err) {
      console.error(err);
    }
  };

  const openNew = () => {
    setEditing({ id: "", serviceId: "", serviceName: "", resourceName: "", type: "Software", provider: "", monthlyCost: 0 });
    setShowForm(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;

    try {
      if (editing.id) {
        await sql`
          UPDATE service_resources
          SET service_id = ${editing.serviceId},
              resource_name = ${editing.resourceName},
              type = ${editing.type},
              provider = ${editing.provider},
              cost = ${editing.monthlyCost}
          WHERE id = ${editing.id}
        `;
        toast.success("Resource updated");
      } else {
        await sql`
          INSERT INTO service_resources (id, service_id, resource_name, type, provider, cost)
          VALUES (gen_random_uuid(), ${editing.serviceId}, ${editing.resourceName}, ${editing.type}, ${editing.provider}, ${editing.monthlyCost})
        `;
        toast.success("Resource added");
      }
      loadData(); // penting!
      setShowForm(false);
      setEditing(null);
    } catch (err) {
      console.error(err);
      toast.error("Failed to save resource");
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await sql`DELETE FROM service_resources WHERE id = ${id}`;
      toast.success("Resource deleted");
      loadData();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold">Service Resources</h1>
          <p className="text-sm text-muted-foreground text-foreground/60">Kebutuhan infrastruktur dan tools per layanan</p>
        </div>
        <Button variant="hero" size="sm" onClick={openNew}>
          <Plus className="mr-2 h-4 w-4" /> Tambah Resource
        </Button>
      </div>

      {showForm && editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4">
          <div className="glass rounded-2xl p-6 w-full max-w-lg border border-white/20 shadow-2xl">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-heading font-semibold text-lg underline underline-offset-8 decoration-primary/50">
                {editing.id ? "Edit Resource" : "Tambah Resource Baru"}
              </h2>
              <button onClick={() => setShowForm(false)} className="text-muted-foreground hover:text-foreground">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid gap-2">
                <label className="text-xs font-bold uppercase tracking-widest opacity-70">Nama Layanan</label>
                <select
                  onChange={(e) => {
                    const selected = services.find(s => s.id === e.target.value);
                    setEditing({
                      ...editing,
                      serviceId: e.target.value, // ✅ INI YANG MASUK DB
                      serviceName: selected?.name || "", // cuma buat tampil
                    });
                  }}
                  className="flex h-10 w-full rounded-md border border-white/10 bg-background text-foreground ..."
                >
                  <option value="">Pilih layanan...</option>
                  {services.map((item) => (
                    <option value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <label className="text-xs font-bold uppercase tracking-widest opacity-70">Nama Resource</label>
                  <Input
                    value={editing.resourceName}
                    onChange={e => setEditing({ ...editing, resourceName: e.target.value })}
                    placeholder="Contoh: AWS EC2"
                    className="bg-white/5 border-white/10"
                  />
                </div>
                <div className="grid gap-2">
                  <label className="text-xs font-bold uppercase tracking-widest opacity-70">Tipe</label>
                  <select
                    value={editing.type}
                    onChange={e => setEditing({ ...editing, type: e.target.value as any })}
                    className="flex h-10 w-full rounded-md border border-white/10 bg-background text-foreground ..."
                  >
                    <option value="Cloud">Cloud Hosting</option>
                    <option value="Software">Software License</option>
                    <option value="Tool">Hardware/Tool</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <label className="text-xs font-bold uppercase tracking-widest opacity-70">Provider</label>
                  <Input
                    value={editing.provider}
                    onChange={e => setEditing({ ...editing, provider: e.target.value })}
                    placeholder="Contoh: Amazon"
                    className="bg-white/5 border-white/10"
                  />
                </div>
                <div className="grid gap-2">
                  <label className="text-xs font-bold uppercase tracking-widest opacity-70">Biaya Bulanan (Rp)</label>
                  <Input
                    type="number"
                    value={editing.monthlyCost}
                    onChange={e => setEditing({ ...editing, monthlyCost: Number(e.target.value) })}
                    className="bg-white/5 border-white/10"
                  />
                </div>
              </div>
              <div className="flex gap-3 pt-4">
                <Button type="submit" variant="hero" className="flex-1">Simpan Data</Button>
                <Button type="button" variant="outline" onClick={() => setShowForm(false)} className="flex-1">Batal</Button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { icon: Cloud, label: "Cloud Services", value: list.filter(i => i.type === 'Cloud').length, color: "text-blue-500", bg: "bg-blue-500/10" },
          { icon: Laptop, label: "Software Licenses", value: list.filter(i => i.type === 'Software').length, color: "text-purple-500", bg: "bg-purple-500/10" },
          { icon: Wrench, label: "Tools & Others", value: list.filter(i => i.type === 'Tool').length, color: "text-orange-500", bg: "bg-orange-500/10" },
        ].map((stat, i) => (
          <div key={i} className="glass rounded-2xl p-5 border border-white/10 shadow-sm hover:scale-[1.02] transition-transform">
            <div className="flex items-center gap-4">
              <div className={`p-3 rounded-xl ${stat.bg} ${stat.color}`}>
                <stat.icon className="h-6 w-6" />
              </div>
              <div>
                <p className="text-3xl font-bold font-heading">{stat.value}</p>
                <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">{stat.label}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="glass rounded-2xl border border-white/10 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/5 bg-white/5">
                <th className="text-left py-4 px-6 font-bold uppercase text-[10px] tracking-widest text-muted-foreground">Layanan</th>
                <th className="text-left py-4 px-6 font-bold uppercase text-[10px] tracking-widest text-muted-foreground">Resource</th>
                <th className="text-left py-4 px-6 font-bold uppercase text-[10px] tracking-widest text-muted-foreground">Tipe</th>
                <th className="text-left py-4 px-6 font-bold uppercase text-[10px] tracking-widest text-muted-foreground">Provider</th>
                <th className="text-right py-4 px-6 font-bold uppercase text-[10px] tracking-widest text-muted-foreground">Biaya / Bln</th>
                <th className="text-right py-4 px-6 font-bold uppercase text-[10px] tracking-widest text-muted-foreground">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {list.length > 0 ? list.map((item) => (
                <tr key={item.id} className="border-b border-white/5 hover:bg-white/[0.02] transition-colors group">
                  <td className="py-4 px-6 font-medium text-foreground">{item.serviceName}</td>
                  <td className="py-4 px-6 font-mono text-xs opacity-80">{item.resourceName}</td>
                  <td className="py-4 px-6">
                    <span className={`text-[10px] font-bold px-2 py-1 rounded-full border ${item.type === 'Cloud' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' :
                      item.type === 'Software' ? 'bg-purple-500/10 text-purple-400 border-purple-500/20' :
                        'bg-orange-500/10 text-orange-400 border-orange-500/20'
                      }`}>
                      {item.type}
                    </span>
                  </td>
                  <td className="py-4 px-6 opacity-70 italic">{item.provider}</td>
                  <td className="py-4 px-6 text-right font-mono font-bold">Rp {item.monthlyCost.toLocaleString('id-ID')}</td>
                  <td className="py-4 px-6">
                    <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-white/10" onClick={() => { setEditing(item); setShowForm(true); }}>
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-destructive/10 hover:text-destructive" onClick={() => handleDelete(item.id)}>
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-muted-foreground italic">Belum ada data resource.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

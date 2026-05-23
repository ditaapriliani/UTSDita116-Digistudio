import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, X, Check, Laptop, ShieldCheck, Activity, Database, AlertCircle } from "lucide-react";
import { sql } from "@/lib/neonClient";

interface ResourceStatus {
  id: string;
  resourceName: string;
  assignedTo: string;
  status: "Active" | "Idle" | "Under Maintenance";
  usage: number; // percentage
  health: "Healthy" | "Attention" | "Critical";
}

export default function Logistics() {
  const [items, setItems] = useState<ResourceStatus[]>([]);
  const [editing, setEditing] = useState<ResourceStatus | null>(null);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const data = await sql`SELECT * FROM logistics_resources ORDER BY created_at DESC`;
      if (data) {
        const mapped = data.map((item: any) => ({
          id: item.id,
          resourceName: item.resource_name,
          assignedTo: item.assigned_to,
          status: item.status || "Active",
          usage: item.usage || 0,
          health: item.health || "Healthy",
        }));
        setItems(mapped);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;

    try {
      if (editing.id) {
        await sql`
          UPDATE logistics_resources
          SET resource_name = ${editing.resourceName},
              assigned_to = ${editing.assignedTo},
              status = ${editing.status},
              usage = ${editing.usage},
              health = ${editing.health}
          WHERE id = ${editing.id}
        `;
        toast.success("Updated");
      } else {
        await sql`
          INSERT INTO logistics_resources (id, resource_name, assigned_to, status, usage, health)
          VALUES (gen_random_uuid(), ${editing.resourceName}, ${editing.assignedTo}, ${editing.status}, ${editing.usage}, ${editing.health})
        `;
        toast.success("Added");
      }
      loadData();
      setShowForm(false);
      setEditing(null);
    } catch (err) {
      console.error(err);
      toast.error("Failed to save");
    }
  };

  const openNew = () => {
    setEditing({ id: "", resourceName: "", assignedTo: "", status: "Active", usage: 0, health: "Healthy" });
    setShowForm(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold">Logistics Status</h1>
          <p className="text-sm text-muted-foreground text-foreground/60">Status ketersediaan dan beban resource digital</p>
        </div>
        <Button variant="hero" size="sm" onClick={openNew}>
          <Plus className="mr-2 h-4 w-4" /> Monitor Baru
        </Button>
      </div>

      {showForm && editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4">
          <div className="glass rounded-2xl p-6 w-full max-w-lg border border-white/20 shadow-2xl">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-heading font-semibold text-lg underline underline-offset-8 decoration-primary/50">
                {editing.id ? "Edit Status Resource" : "Tambah Monitor Resource"}
              </h2>
              <button onClick={() => setShowForm(false)} className="text-muted-foreground hover:text-foreground">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <label className="text-xs font-bold uppercase tracking-widest opacity-70">Nama Resource</label>
                  <Input
                    value={editing.resourceName}
                    onChange={e => setEditing({ ...editing, resourceName: e.target.value })}
                    placeholder="Contoh: GitHub Seat #4"
                    className="bg-white/5 border-white/10"
                  />
                </div>
                <div className="grid gap-2">
                  <label className="text-xs font-bold uppercase tracking-widest opacity-70">Dialokasikan Ke</label>
                  <Input
                    value={editing.assignedTo}
                    onChange={e => setEditing({ ...editing, assignedTo: e.target.value })}
                    placeholder="Contoh: Frontend Project"
                    className="bg-white/5 border-white/10"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <label className="text-xs font-bold uppercase tracking-widest opacity-70">Status Akun/Server</label>
                  <select
                    value={editing.status}
                    onChange={e => setEditing({ ...editing, status: e.target.value as any })}
                    className="flex h-10 w-full rounded-md border border-white/10 bg-background text-foreground ..."
                  >
                    <option value="Active">Active</option>
                    <option value="Idle">Idle</option>
                    <option value="Under Maintenance">Maintenance</option>
                  </select>
                </div>
                <div className="grid gap-2">
                  <label className="text-xs font-bold uppercase tracking-widest opacity-70">Beban / Penggunaan (%)</label>
                  <Input
                    type="number"
                    value={editing.usage}
                    onChange={e => setEditing({ ...editing, usage: Number(e.target.value) })}
                    className="bg-white/5 border-white/10"
                  />
                </div>
              </div>
              <div className="grid gap-2">
                <label className="text-xs font-bold uppercase tracking-widest opacity-70">Health Status</label>
                <select
                  value={editing.health}
                  onChange={e => setEditing({ ...editing, health: e.target.value as any })}
                  className="flex h-10 w-full rounded-md border border-white/10 bg-background text-foreground ..."
                >
                  <option value="Healthy">Healthy</option>
                  <option value="Attention">Need Attention</option>
                  <option value="Critical">Critical</option>
                </select>
              </div>
              <div className="flex gap-3 pt-4">
                <Button type="submit" variant="hero" className="flex-1">Simpan Monitor</Button>
                <Button type="button" variant="outline" onClick={() => setShowForm(false)} className="flex-1">Batal</Button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-4 text-sm font-medium">
        {[
          { icon: Activity, label: "Live Monitoring", value: items.length, color: "text-blue-500", bg: "bg-blue-500/5" },
          { icon: Database, label: "Resource Idle", value: items.filter(i => i.status === 'Idle').length, color: "text-orange-500", bg: "bg-orange-500/5" },
          { icon: ShieldCheck, label: "Healthy Assets", value: items.filter(i => i.health === 'Healthy').length, color: "text-emerald-500", bg: "bg-emerald-500/5" },
          { icon: AlertCircle, label: "Issues Detected", value: items.filter(i => i.health === 'Critical').length, color: "text-destructive", bg: "bg-destructive/5" },
        ].map((stat, i) => (
          <div key={i} className={`p-4 rounded-2xl border border-white/5 glass shadow-sm ${stat.bg}`}>
            <div className="flex items-center justify-between mb-2">
              <stat.icon className={`h-4 w-4 ${stat.color}`} />
              <span className="text-2xl font-bold font-heading">{stat.value}</span>
            </div>
            <p className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="glass rounded-2xl border border-white/10 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/5 bg-white/5">
                <th className="text-left py-4 px-6 font-bold uppercase text-[10px] tracking-widest text-muted-foreground">Resource / Alokasi</th>
                <th className="text-left py-4 px-6 font-bold uppercase text-[10px] tracking-widest text-muted-foreground">Status</th>
                <th className="text-left py-4 px-6 font-bold uppercase text-[10px] tracking-widest text-muted-foreground">Beban Penggunaan</th>
                <th className="text-left py-4 px-6 font-bold uppercase text-[10px] tracking-widest text-muted-foreground">Health</th>
                <th className="text-right py-4 px-6 font-bold uppercase text-[10px] tracking-widest text-muted-foreground">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id} className="border-b border-white/5 hover:bg-white/[0.02] transition-colors group">
                  <td className="py-4 px-6">
                    <div className="flex flex-col">
                      <span className="font-medium text-foreground">{item.resourceName}</span>
                      <span className="text-[10px] text-muted-foreground uppercase">{item.assignedTo}</span>
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-2">
                      <div className={`h-1.5 w-1.5 rounded-full animate-pulse ${item.status === 'Active' ? 'bg-success' : item.status === 'Idle' ? 'bg-warning' : 'bg-muted'}`} />
                      <span className="text-[11px] font-bold text-foreground/80">{item.status}</span>
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-3">
                      <div className="flex-1 h-1.5 bg-white/5 rounded-full overflow-hidden max-w-[100px]">
                        <div className={`h-full transition-all duration-1000 ${item.usage > 80 ? 'bg-destructive' : item.usage > 50 ? 'bg-warning' : 'bg-primary'
                          }`} style={{ width: `${item.usage}%` }} />
                      </div>
                      <span className="text-[11px] font-mono font-bold">{item.usage}%</span>
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${item.health === 'Healthy' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                      item.health === 'Attention' ? 'bg-warning/10 text-warning border-warning/20' :
                        'bg-destructive/10 text-destructive border-destructive/20'
                      }`}>
                      {(item.health || 'Healthy').toUpperCase()}
                    </span>
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => { setEditing(item); setShowForm(true); }}>
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive/70 hover:text-destructive" onClick={async () => {
                        try {
                          await sql`DELETE FROM logistics_resources WHERE id = ${item.id}`;
                          toast.success("Deleted");
                          loadData();
                        } catch (err) {
                          console.error(err);
                        }
                      }}>
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

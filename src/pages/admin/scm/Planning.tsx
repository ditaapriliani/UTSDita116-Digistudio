import { useEffect, useState } from "react";
import { sql } from "@/lib/neonClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, X, Check, Calendar, TrendingUp, BarChart3, Users } from "lucide-react";

interface PlanningRequest {
  id: string;
  itemName: string;
  priority: "High" | "Medium" | "Low";
  targetDate: string;
  estimatedCost: number;
  reason: string;
  status: "Projected" | "Approved" | "Completed";
}

export default function Planning() {
  const [plans, setPlans] = useState<PlanningRequest[]>([]);
  const [editing, setEditing] = useState<PlanningRequest | null>(null);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    fetchPlans();
  }, []);

  const fetchPlans = async () => {
    try {
      const data = await sql`SELECT * FROM planning_resources ORDER BY created_at DESC`;

    const mapped = data.map((item: any) => ({
      id: item.id,
      itemName: item.need_name,
      priority: item.priority,
      targetDate: item.target_date ? new Date(item.target_date).toISOString().split('T')[0] : "",
      estimatedCost: item.estimated_cost || 0,
      reason: item.reason,
      status: item.status ? (item.status.charAt(0).toUpperCase() + item.status.slice(1)) as any : "Projected",
    }));

    setPlans(mapped);
    } catch (error) {
      console.error(error);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;

    // UPDATE
    if (editing.id) {
      try {
        await sql`
          UPDATE planning_resources
          SET need_name = ${editing.itemName},
              priority = ${editing.priority},
              target_date = ${editing.targetDate || null},
              estimated_cost = ${editing.estimatedCost},
              reason = ${editing.reason},
              status = ${editing.status.toLowerCase()}
          WHERE id = ${editing.id}
        `;
        toast.success("Planning item updated");
        await fetchPlans();
        setShowForm(false);
        setEditing(null);
      } catch (error: any) {
        console.error("DEBUG - Update error:", error);
        toast.error(`Update gagal: ${error.message}`);
      }

    } else {
      // CREATE
      try {
        await sql`
          INSERT INTO planning_resources (id, need_name, priority, target_date, estimated_cost, reason, status)
          VALUES (gen_random_uuid(), ${editing.itemName}, ${editing.priority}, ${editing.targetDate || null}, ${editing.estimatedCost || 0}, ${editing.reason}, ${editing.status.toLowerCase()})
        `;
        toast.success("New planning requirement added");
        await fetchPlans();
        setShowForm(false);
        setEditing(null);
      } catch (error: any) {
        console.error("DEBUG - Insert error:", error);
        toast.error(`Tambah data gagal: ${error.message}`);
      }
    }
  };

  const openNew = () => {
    setEditing({
      id: "",
      itemName: "",
      priority: "Medium",
      targetDate: "",
      estimatedCost: 0,
      reason: "",
      status: "Projected"
    });
    setShowForm(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold">Resource Planning</h1>
          <p className="text-sm text-muted-foreground text-foreground/60">Perencanaan dan proyeksi kebutuhan resource mendatang</p>
        </div>
        <Button variant="hero" size="sm" onClick={openNew}>
          <Plus className="mr-2 h-4 w-4" /> Buat Perencanaan
        </Button>
      </div>

      {showForm && editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4">
          <div className="glass rounded-2xl p-6 w-full max-w-lg border border-white/20 shadow-2xl">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-heading font-semibold text-lg underline underline-offset-8 decoration-primary/50">
                {editing.id ? "Edit Item Perencanaan" : "Buat Item Perencanaan Baru"}
              </h2>
              <button onClick={() => setShowForm(false)} className="text-muted-foreground hover:text-foreground">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid gap-2">
                <label className="text-xs font-bold uppercase tracking-widest opacity-70">Nama Kebutuhan</label>
                <Input
                  value={editing.itemName}
                  onChange={e => setEditing({ ...editing, itemName: e.target.value })}
                  placeholder="Contoh: Canva Pro Team Seat"
                  className="bg-white/5 border-white/10"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <label className="text-xs font-bold uppercase tracking-widest opacity-70">Prioritas</label>
                  <select
                    value={editing.priority}
                    onChange={e => setEditing({ ...editing, priority: e.target.value as any })}
                    className="flex h-10 w-full rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm"
                  >
                    <option value="High">High Priority</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low Priority</option>
                  </select>
                </div>
                <div className="grid gap-2">
                  <label className="text-xs font-bold uppercase tracking-widest opacity-70">Target Implementasi</label>
                  <Input
                    type="date"
                    value={editing.targetDate}
                    onChange={e => setEditing({ ...editing, targetDate: e.target.value })}
                    className="bg-white/5 border-white/10"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <label className="text-xs font-bold uppercase tracking-widest opacity-70">Estimasi Biaya (Rp)</label>
                  <Input
                    type="number"
                    value={editing.estimatedCost}
                    onChange={e => setEditing({ ...editing, estimatedCost: Number(e.target.value) })}
                    className="bg-white/5 border-white/10"
                  />
                </div>
                <div className="grid gap-2">
                  <label className="text-xs font-bold uppercase tracking-widest opacity-70">Status</label>
                  <select
                    value={editing.status}
                    onChange={e => setEditing({ ...editing, status: e.target.value as any })}
                    className="flex h-10 w-full rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm"
                  >
                    <option value="Projected">Projected</option>
                    <option value="Approved">Approved</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
              </div>
              <div className="grid gap-2">
                <label className="text-xs font-bold uppercase tracking-widest opacity-70">Alasan Kebutuhan</label>
                <textarea
                  value={editing.reason}
                  onChange={e => setEditing({ ...editing, reason: e.target.value })}
                  className="flex min-h-[80px] w-full rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  placeholder="Jelaskan mengapa resource ini dibutuhkan..."
                />
              </div>
              <div className="flex gap-3 pt-4">
                <Button type="submit" variant="hero" className="flex-1">Simpan Rencana</Button>
                <Button type="button" variant="outline" onClick={() => setShowForm(false)} className="flex-1">Batal</Button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { 
            icon: TrendingUp, 
            label: "Proyeksi Budget Bln Depan", 
            value: `Rp ${(plans.filter(p => p.status !== 'Completed').reduce((sum, p) => sum + (p.estimatedCost || 0), 0)).toLocaleString('id-ID')}`, 
            sub: "Total kebutuhan pending/approved", 
            color: "text-emerald-500", 
            bg: "bg-emerald-500/10" 
          },
          { 
            icon: Users, 
            label: "Resource Requests", 
            value: plans.length, 
            sub: `Pending approval: ${plans.filter(p => p.status === 'Projected').length}`, 
            color: "text-primary", 
            bg: "bg-primary/10" 
          },
          { 
            icon: Calendar, 
            label: "Target Utama", 
            value: plans.length > 0 ? plans.sort((a, b) => b.estimatedCost - a.estimatedCost)[0].itemName : "-", 
            sub: plans.length > 0 ? `Estimasi: Rp ${plans.sort((a, b) => b.estimatedCost - a.estimatedCost)[0].estimatedCost.toLocaleString('id-ID')}` : "Belum ada target", 
            color: "text-warning", 
            bg: "bg-warning/10" 
          },
        ].map((item, i) => (
          <div key={i} className="glass rounded-2xl p-6 border border-white/10 shadow-sm transition-all hover:scale-105">
            <div className={`p-2 w-fit rounded-lg mb-4 ${item.bg} ${item.color}`}>
              <item.icon className="h-5 w-5" />
            </div>
            <p className="text-2xl font-bold font-heading tabular-nums">{item.value}</p>
            <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">{item.label}</p>
            <p className="text-[10px] text-muted-foreground/60 mt-1">{item.sub}</p>
          </div>
        ))}
      </div>

      <div className="glass rounded-2xl border border-white/10 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/5 bg-white/5">
                <th className="text-left py-4 px-6 font-bold uppercase text-[10px] tracking-widest text-muted-foreground">Kebutuhan / Alasan</th>
                <th className="text-left py-4 px-6 font-bold uppercase text-[10px] tracking-widest text-muted-foreground">Prioritas</th>
                <th className="text-left py-4 px-6 font-bold uppercase text-[10px] tracking-widest text-muted-foreground">Target</th>
                <th className="text-left py-4 px-6 font-bold uppercase text-[10px] tracking-widest text-muted-foreground">Estimasi</th>
                <th className="text-left py-4 px-6 font-bold uppercase text-[10px] tracking-widest text-muted-foreground">Status</th>
                <th className="text-right py-4 px-6 font-bold uppercase text-[10px] tracking-widest text-muted-foreground">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {plans.map((plan) => (
                <tr key={plan.id} className="border-b border-white/5 hover:bg-white/[0.02] transition-colors group">
                  <td className="py-4 px-6">
                    <div className="flex flex-col">
                      <span className="font-medium text-foreground">{plan.itemName}</span>
                      <span className="text-[10px] text-muted-foreground line-clamp-1 italic">{plan.reason}</span>
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded-md border ${plan.priority === 'High' ? 'bg-destructive/10 text-destructive border-destructive/20' :
                      plan.priority === 'Medium' ? 'bg-warning/10 text-warning border-warning/20' :
                        'bg-blue-500/10 text-blue-400 border-blue-500/20'
                      }`}>
                      {plan.priority.toUpperCase()}
                    </span>
                  </td>
                  <td className="py-4 px-6 font-mono text-xs">{plan.targetDate}</td>
                  <td className="py-4 px-6 font-bold">Rp {plan.estimatedCost.toLocaleString('id-ID')}</td>
                  <td className="py-4 px-6">
                    <span className={`text-[10px] font-bold px-2 py-1 rounded-full ${plan.status === 'Approved' ? 'bg-success/20 text-success' :
                      plan.status === 'Completed' ? 'bg-secondary/20 text-secondary' :
                        'bg-muted text-muted-foreground'
                      }`}>
                      {plan.status}
                    </span>
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => { setEditing(plan); setShowForm(true); }}>
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-destructive/70 hover:text-destructive"
                        onClick={async () => {
                          try {
                            await sql`DELETE FROM planning_resources WHERE id = ${plan.id}`;
                            toast.success("Deleted");
                            fetchPlans();
                          } catch (error) {
                            console.error(error);
                          }
                        }}
                      >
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

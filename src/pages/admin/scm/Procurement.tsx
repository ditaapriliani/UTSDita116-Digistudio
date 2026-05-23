import { useEffect, useState } from "react";
// import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, X, Check, ShoppingBag, CreditCard, CalendarDays, ExternalLink } from "lucide-react";
import { sql } from "@/lib/neonClient";


interface ProcurementLog {
  id: string;
  itemName: string;
  vendor: string;
  amount: number;
  purchaseDate: string;
  expiryDate: string;
  status: "Active" | "Pending Renewal" | "Canceled";
}

export default function Procurement() {
  const [logs, setLogs] = useState<ProcurementLog[]>([]);
  const [editing, setEditing] = useState<ProcurementLog | null>(null);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const data = await sql`SELECT * FROM procurements ORDER BY created_at DESC`;
      if (data) {
        const mapped = data.map((item: any) => ({
          id: item.id,
          itemName: item.item_name,
          vendor: item.vendor,
          amount: item.cost || 0,
          purchaseDate: item.purchase_date ? new Date(item.purchase_date).toISOString().split('T')[0] : "",
          expiryDate: item.expired_date ? new Date(item.expired_date).toISOString().split('T')[0] : "",
          status: item.status,
        }));
        setLogs(mapped);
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
        // ✅ EDIT (UPDATE)
        await sql`
          UPDATE procurements
          SET item_name = ${editing.itemName},
              vendor = ${editing.vendor},
              cost = ${editing.amount},
              purchase_date = ${editing.purchaseDate},
              expired_date = ${editing.expiryDate},
              status = ${editing.status}
          WHERE id = ${editing.id}
        `;
        toast.success("Berhasil diupdate");
      } else {
        // ✅ TAMBAH (INSERT)
        await sql`
          INSERT INTO procurements (id, item_name, vendor, cost, purchase_date, expired_date, status)
          VALUES (gen_random_uuid(), ${editing.itemName}, ${editing.vendor}, ${editing.amount}, ${editing.purchaseDate}, ${editing.expiryDate}, ${editing.status})
        `;
        toast.success("Berhasil ditambah");
      }

      loadData();
      setShowForm(false);
      setEditing(null);
    } catch (err) {
      console.error(err);
      toast.error("Terjadi kesalahan");
    }
  };
  const openNew = () => {
    setEditing({ id: "", itemName: "", vendor: "", amount: 0, purchaseDate: "", expiryDate: "", status: "Active" });
    setShowForm(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold">Procurement</h1>
          <p className="text-sm text-muted-foreground text-foreground/60">Pencatatan pembelian dan lisensi digital</p>
        </div>
        <Button variant="hero" size="sm" onClick={openNew}>
          <Plus className="mr-2 h-4 w-4" /> Catat Pembelian
        </Button>
      </div>

      {showForm && editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4">
          <div className="glass rounded-2xl p-6 w-full max-w-lg border border-white/20 shadow-2xl">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-heading font-semibold text-lg underline underline-offset-8 decoration-primary/50">
                {editing.id ? "Edit Catatan" : "Catat Pembelian Baru"}
              </h2>
              <button onClick={() => setShowForm(false)} className="text-muted-foreground hover:text-foreground">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <label className="text-xs font-bold uppercase tracking-widest opacity-70">Nama Item / Layanan</label>
                  <Input
                    value={editing.itemName}
                    onChange={e => setEditing({ ...editing, itemName: e.target.value })}
                    placeholder="Contoh: VPS DigitalOcean"
                    className="bg-white/5 border-white/10"
                  />
                </div>
                <div className="grid gap-2">
                  <label className="text-xs font-bold uppercase tracking-widest opacity-70">Vendor / Provider</label>
                  <Input
                    value={editing.vendor}
                    onChange={e => setEditing({ ...editing, vendor: e.target.value })}
                    placeholder="Contoh: Cloudflare"
                    className="bg-white/5 border-white/10"
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="grid gap-2">
                  <label className="text-xs font-bold uppercase tracking-widest opacity-70">Harga (Rp)</label>
                  <Input
                    type="number"
                    value={editing.amount}
                    onChange={e => setEditing({ ...editing, amount: Number(e.target.value) })}
                    className="bg-white/5 border-white/10"
                  />
                </div>
                <div className="grid gap-2">
                  <label className="text-xs font-bold uppercase tracking-widest opacity-70">Tgl Beli</label>
                  <Input
                    type="date"
                    value={editing.purchaseDate}
                    onChange={e => setEditing({ ...editing, purchaseDate: e.target.value })}
                    className="bg-white/5 border-white/10"
                  />
                </div>
                <div className="grid gap-2">
                  <label className="text-xs font-bold uppercase tracking-widest opacity-70">Tgl Expired</label>
                  <Input
                    type="date"
                    value={editing.expiryDate}
                    onChange={e => setEditing({ ...editing, expiryDate: e.target.value })}
                    className="bg-white/5 border-white/10"
                  />
                </div>
              </div>
              <div className="grid gap-2">
                <label className="text-xs font-bold uppercase tracking-widest opacity-70">Status</label>
                <select
                  value={editing.status}
                  onChange={e => setEditing({ ...editing, status: e.target.value as any })}
                  className="flex h-10 w-full rounded-md border border-white/10 bg-background text-foreground ..."
                >
                  <option value="Active">Active / Paid</option>
                  <option value="Pending Renewal">Pending Renewal</option>
                  <option value="Canceled">Canceled</option>
                </select>
              </div>
              <div className="flex gap-3 pt-4">
                <Button type="submit" variant="hero" className="flex-1">Simpan Catatan</Button>
                <Button type="button" variant="outline" onClick={() => setShowForm(false)} className="flex-1">Batal</Button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-4">
        {[
          { icon: ShoppingBag, label: "Total Asset", value: logs.length, color: "text-blue-500", bg: "bg-blue-500/10" },
          { 
            icon: CreditCard, 
            label: "Total Biaya Bln Ini", 
            value: `Rp ${(logs.filter(l => {
              const d = new Date(l.purchaseDate);
              return d.getMonth() === new Date().getMonth() && d.getFullYear() === new Date().getFullYear();
            }).reduce((sum, l) => sum + (l.amount || 0), 0) / 1000000).toFixed(1)}jt`, 
            color: "text-emerald-500", 
            bg: "bg-emerald-500/10" 
          },
          { icon: CalendarDays, label: "Akan Expired", value: logs.filter(l => l.status === 'Pending Renewal').length, color: "text-warning", bg: "bg-warning/10" },
          { 
            icon: Check, 
            label: "Status Aman", 
            value: logs.length > 0 ? `${((logs.filter(l => l.status === 'Active').length / logs.length) * 100).toFixed(0)}%` : "100%", 
            color: "text-secondary", 
            bg: "bg-secondary/10" 
          },
        ].map((stat, i) => (
          <div key={i} className="glass rounded-2xl p-5 border border-white/10 shadow-sm relative overflow-hidden group">
            <div className={`absolute top-0 right-0 p-2 opacity-5 scale-150 transition-transform group-hover:scale-[2] ${stat.color}`}>
              <stat.icon className="h-12 w-12" />
            </div>
            <p className="text-2xl font-bold font-heading tabular-nums">{stat.value}</p>
            <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="glass rounded-2xl border border-white/10 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/5 bg-white/5">
                <th className="text-left py-4 px-6 font-bold uppercase text-[10px] tracking-widest text-muted-foreground">Item / Vendor</th>
                <th className="text-left py-4 px-6 font-bold uppercase text-[10px] tracking-widest text-muted-foreground">Harga</th>
                <th className="text-left py-4 px-6 font-bold uppercase text-[10px] tracking-widest text-muted-foreground">Pembelian</th>
                <th className="text-left py-4 px-6 font-bold uppercase text-[10px] tracking-widest text-muted-foreground">Exp. Date</th>
                <th className="text-left py-4 px-6 font-bold uppercase text-[10px] tracking-widest text-muted-foreground">Status</th>
                <th className="text-right py-4 px-6 font-bold uppercase text-[10px] tracking-widest text-muted-foreground">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => (
                <tr key={log.id} className="border-b border-white/5 hover:bg-white/[0.02] transition-colors group">
                  <td className="py-4 px-6">
                    <div className="flex flex-col">
                      <span className="font-medium text-foreground">{log.itemName}</span>
                      <span className="text-[10px] text-muted-foreground uppercase tracking-tighter">{log.vendor}</span>
                    </div>
                  </td>
                  <td className="py-4 px-6 font-mono text-xs font-bold text-foreground/80">
                    Rp {log.amount.toLocaleString('id-ID')}
                  </td>
                  <td className="py-4 px-6 text-xs text-muted-foreground">{log.purchaseDate}</td>
                  <td className="py-4 px-6 text-xs font-mono font-bold text-warning">
                    {log.expiryDate}
                  </td>
                  <td className="py-4 px-6">
                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded-md border ${log.status === 'Active' ? 'bg-success/10 text-success border-success/20' :
                      log.status === 'Pending Renewal' ? 'bg-warning/10 text-warning border-warning/20' :
                        'bg-muted text-muted-foreground border-border/50'
                      }`}>
                      {log.status.toUpperCase()}
                    </span>
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => { setEditing(log); setShowForm(true); }}>
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive/70 hover:text-destructive" onClick={async () => {
                        try {
                          await sql`DELETE FROM procurements WHERE id = ${log.id}`;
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

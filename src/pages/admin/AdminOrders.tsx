import { useState, useEffect } from "react";
import { sql } from "@/lib/neonClient";
import { useServices } from "@/hooks/useServices";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, X } from "lucide-react";

const statusOptions = ["pending", "in_progress", "revision", "completed", "cancelled"];

const statusColor: Record<string, string> = {
  pending: "bg-warning/20 text-warning",
  in_progress: "bg-primary/20 text-primary",
  revision: "bg-destructive/20 text-destructive",
  completed: "bg-success/20 text-success",
  cancelled: "bg-destructive/20 text-destructive",
};

export default function AdminOrders() {
  const { services } = useServices();

  const [list, setList] = useState<any[]>([]);
  const [editing, setEditing] = useState<any | null>(null);
  const [showForm, setShowForm] = useState(false);

  // ====================
  // LOAD DATA
  // ====================
  const loadOrders = async () => {
    try {
      const data = await sql`SELECT * FROM orders ORDER BY id ASC`;
      if (data) {
        setList(data);
      }
    } catch (err) {
      console.error(err);
      toast.error("Gagal ambil data");
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  // ====================
  // FORM
  // ====================
  const openNew = () => {
    setEditing({
      id: null,
      customerName: "",
      serviceId: "",
      serviceName: "",
      status: "pending",
      totalPrice: 0,
      notes: "",
    });
    setShowForm(true);
  };

  const openEdit = (o: any) => {
    setEditing({
      id: o.id,
      customerName: o.customer,
      serviceName: o.service,
      serviceId: "",
      status: o.status,
      totalPrice: o.total,
      notes: o.notes,
    });
    setShowForm(true);
  };

  // ====================
  // SAVE
  // ====================
  const handleSave = async () => {
    if (!editing?.customerName || !editing?.serviceName) {
      toast.error("Customer dan layanan wajib diisi.");
      return;
    }

    try {
      if (editing.id) {
        // UPDATE
        await sql`
          UPDATE orders
          SET customer = ${editing.customerName},
              service = ${editing.serviceName},
              status = ${editing.status},
              total = ${editing.totalPrice},
              notes = ${editing.notes}
          WHERE id = ${editing.id}
        `;
        toast.success("Order diperbarui.");
      } else {
        // INSERT
        const orderCode = `ORD${Date.now()}`;
        await sql`
          INSERT INTO orders (order_code, customer, service, status, total, notes)
          VALUES (${orderCode}, ${editing.customerName}, ${editing.serviceName}, ${editing.status}, ${editing.totalPrice}, ${editing.notes})
        `;
        toast.success("Order ditambahkan.");
      }

      setShowForm(false);
      loadOrders();
    } catch (err) {
      console.error(err);
      toast.error("Gagal menyimpan data.");
    }
  };

  // ====================
  // DELETE
  // ====================
  const handleDelete = async (id: number) => {
    try {
      await sql`DELETE FROM orders WHERE id = ${id}`;
      toast.success("Order dihapus.");
      loadOrders();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-heading text-2xl font-bold">Kelola Order</h1>
        <Button variant="hero" size="sm" onClick={openNew}>
          <Plus className="mr-2 h-4 w-4" /> Tambah
        </Button>
      </div>

      {showForm && editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/70 p-4">
          <div className="glass rounded-2xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-heading font-semibold">
                {editing.id ? "Edit" : "Tambah"} Order
              </h2>
              <button onClick={() => setShowForm(false)}>
                <X className="h-5 w-5 text-muted-foreground" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-1 block">
                  Nama Customer *
                </label>
                <Input
                  value={editing.customerName}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      customerName: e.target.value,
                    })
                  }
                />
              </div>

              <div>
                <label className="text-sm font-medium mb-1 block">
                  Layanan *
                </label>
                <select
                  value={editing.serviceName}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      serviceName: e.target.value,
                    })
                  }
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  <option value="">Pilih layanan...</option>
                  {services.map((s: any) => (
                    <option key={s.id} value={s.title}>
                      {s.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium mb-1 block">
                    Total Harga
                  </label>
                  <Input
                    type="number"
                    value={editing.totalPrice}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        totalPrice: Number(e.target.value),
                      })
                    }
                    className="[appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium mb-1 block">
                    Status
                  </label>
                  <select
                    value={editing.status}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        status: e.target.value,
                      })
                    }
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  >
                    {statusOptions.map((s) => (
                      <option key={s} value={s}>
                        {s.replace("_", " ")}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium mb-1 block">
                  Catatan
                </label>
                <Textarea
                  rows={2}
                  value={editing.notes}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      notes: e.target.value,
                    })
                  }
                />
              </div>

              <div className="flex gap-2">
                <Button
                  variant="hero"
                  onClick={handleSave}
                  className="flex-1"
                >
                  Simpan
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setShowForm(false)}
                  className="flex-1"
                >
                  Batal
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="glass rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border/50">
                <th className="text-left py-3 px-4">ID</th>
                <th className="text-left py-3 px-4">Customer</th>
                <th className="text-left py-3 px-4 hidden sm:table-cell">
                  Layanan
                </th>
                <th className="text-left py-3 px-4 hidden md:table-cell">
                  Status
                </th>
                <th className="text-right py-3 px-4 hidden md:table-cell">
                  Total
                </th>
                <th className="text-right py-3 px-4">Aksi</th>
              </tr>
            </thead>

            <tbody>
              {list.map((o) => (
                <tr key={o.id} className="border-b border-border/30">
                  <td className="py-3 px-4 font-mono text-xs">
                    {o.order_code}
                  </td>
                  <td className="py-3 px-4 font-medium">{o.customer}</td>
                  <td className="py-3 px-4 hidden sm:table-cell">
                    {o.service}
                  </td>
                  <td className="py-3 px-4 hidden md:table-cell">
                    <span
                      className={`text-xs px-2 py-1 rounded ${statusColor[o.status]}`}
                    >
                      {o.status.replace("_", " ")}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right hidden md:table-cell">
                    Rp {o.total?.toLocaleString("id-ID")}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="flex gap-1 justify-end">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => openEdit(o)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDelete(o.id)}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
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
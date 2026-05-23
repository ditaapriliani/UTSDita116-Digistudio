import { useEffect, useState } from "react";
import { sql } from "@/lib/neonClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, X } from "lucide-react";

export default function AdminCustomers() {
  const [list, setList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<any | null>(null);
  const [showForm, setShowForm] = useState(false);

  // ================================
  // 1️⃣ LOAD CUSTOMER DARI SUPABASE
  // ================================
  const loadCustomers = async () => {
    setLoading(true);
    try {
      const data = await sql`SELECT * FROM customers ORDER BY id ASC`;
      if (data) {
        setList(data);
      }
    } catch (error) {
      toast.error("Gagal mengambil data customer");
      console.log(error);
    }

    setLoading(false);
  };

  useEffect(() => {
    loadCustomers();
  }, []);

  // ================================
  // 2️⃣ TAMBAH & UPDATE CUSTOMER
  // ================================
  const handleSave = async () => {
    if (!editing?.name || !editing?.email) {
      toast.error("Nama dan email wajib diisi.");
      return;
    }

    try {
      // Jika ada id → update
      if (editing.id) {
        await sql`
          UPDATE customers
          SET name = ${editing.name},
              email = ${editing.email},
              phone = ${editing.phone},
              company = ${editing.company}
          WHERE id = ${editing.id}
        `;
        toast.success("Customer diperbarui");
      }
      // Tidak ada id → insert baru
      else {
        await sql`
          INSERT INTO customers (name, email, phone, company)
          VALUES (${editing.name}, ${editing.email}, ${editing.phone}, ${editing.company})
        `;
        toast.success("Customer ditambahkan");
      }
    } catch (error) {
      toast.error("Gagal menyimpan data");
    }

    setShowForm(false);
    loadCustomers();
  };

  // ================================
  // 3️⃣ HAPUS CUSTOMER
  // ================================
  const handleDelete = async (id: number) => {
    try {
      await sql`DELETE FROM customers WHERE id = ${id}`;
      toast.success("Customer dihapus");
      loadCustomers();
    } catch (error) {
      toast.error("Gagal menghapus data");
    }
  };

  // ================================
  // Popup form
  // ================================
  const openNew = () => {
    setEditing({
      name: "",
      email: "",
      phone: "",
      company: "",
    });
    setShowForm(true);
  };

  const openEdit = (c: any) => {
    setEditing({ ...c });
    setShowForm(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-heading text-2xl font-bold">Kelola Customer</h1>
        <Button variant="hero" size="sm" onClick={openNew}>
          <Plus className="mr-2 h-4 w-4" /> Tambah
        </Button>
      </div>

      {/* FORM TAMBAH / EDIT */}
      {showForm && editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/70 p-4">
          <div className="glass rounded-2xl p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-heading font-semibold">
                {editing.id ? "Edit" : "Tambah"} Customer
              </h2>
              <button onClick={() => setShowForm(false)}>
                <X className="h-5 w-5 text-muted-foreground" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-1 block">Nama *</label>
                <Input
                  value={editing.name}
                  onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                />
              </div>

              <div>
                <label className="text-sm font-medium mb-1 block">Email *</label>
                <Input
                  type="email"
                  value={editing.email}
                  onChange={(e) => setEditing({ ...editing, email: e.target.value })}
                />
              </div>

              <div>
                <label className="text-sm font-medium mb-1 block">Telepon</label>
                <Input
                  value={editing.phone}
                  onChange={(e) => setEditing({ ...editing, phone: e.target.value })}
                />
              </div>

              <div>
                <label className="text-sm font-medium mb-1 block">Perusahaan</label>
                <Input
                  value={editing.company}
                  onChange={(e) => setEditing({ ...editing, company: e.target.value })}
                />
              </div>

              <div className="flex gap-2">
                <Button variant="hero" onClick={handleSave} className="flex-1">
                  Simpan
                </Button>
                <Button variant="outline" onClick={() => setShowForm(false)} className="flex-1">
                  Batal
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TABLE LIST */}
      <div className="glass rounded-xl overflow-hidden">
        {loading ? (
          <p className="p-4 text-center text-muted-foreground">Memuat data...</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border/50">
                  <th className="py-3 px-4 text-left">Nama</th>
                  <th className="py-3 px-4 text-left hidden sm:table-cell">Email</th>
                  <th className="py-3 px-4 text-left hidden md:table-cell">Perusahaan</th>
                  <th className="py-3 px-4 text-left hidden lg:table-cell">Telepon</th>
                  <th className="py-3 px-4 text-right">Aksi</th>
                </tr>
              </thead>

              <tbody>
                {list.map((c) => (
                  <tr key={c.id} className="border-b border-border/30">
                    <td className="py-3 px-4 font-medium">{c.name}</td>
                    <td className="py-3 px-4 text-muted-foreground hidden sm:table-cell">{c.email}</td>
                    <td className="py-3 px-4 text-muted-foreground hidden md:table-cell">{c.company}</td>
                    <td className="py-3 px-4 text-muted-foreground hidden lg:table-cell">{c.phone}</td>

                    <td className="py-3 px-4 text-right">
                      <div className="flex gap-1 justify-end">
                        <Button variant="ghost" size="icon" onClick={() => openEdit(c)}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => handleDelete(c.id)}>
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
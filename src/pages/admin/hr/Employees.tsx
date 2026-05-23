import React, { useState, useEffect } from "react";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, X, Search, Phone, Mail, Award, Briefcase, Camera, User, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { uploadFile, getFileUrl, deleteFile } from "@/lib/minio";

interface Employee {
  id: string;
  nama: string;
  email: string;
  role: string;
  skill: string;
  nomor_hp: string;
  foto_profil: string | null;
  status_kerja: string;
  created_at: string;
}

const statusOptions = ["Available", "Busy", "On Leave"];

const statusColors: Record<string, string> = {
  Available: "bg-success/20 text-success border-success/30",
  Busy: "bg-warning/20 text-warning border-warning/30",
  "On Leave": "bg-muted-foreground/20 text-muted-foreground border-muted-foreground/30",
};

// Sub-component to resolve MinIO image URL asynchronously
function EmployeeAvatar({ fotoProfil, nama }: { fotoProfil: string | null; nama: string }) {
  const [url, setUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (fotoProfil) {
      setLoading(true);
      getFileUrl(fotoProfil)
        .then(setUrl)
        .catch(err => console.error("Gagal memuat foto profil:", err))
        .finally(() => setLoading(false));
    } else {
      setUrl(null);
    }
  }, [fotoProfil]);

  if (loading) {
    return (
      <div className="w-16 h-16 rounded-full bg-border/30 flex items-center justify-center">
        <Loader2 className="h-5 w-5 animate-spin text-primary" />
      </div>
    );
  }

  if (url) {
    return <img src={url} alt={nama} className="w-16 h-16 rounded-full object-cover border border-border/50" />;
  }

  return (
    <div className="w-16 h-16 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center text-primary font-heading font-bold text-xl uppercase">
      {nama.charAt(0)}
    </div>
  );
}

export default function HREmployees() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(true);

  // Form State
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [editing, setEditing] = useState<Partial<Employee> | null>(null);

  const fetchEmployees = async () => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams();
      if (search) queryParams.append("search", search);
      if (statusFilter) queryParams.append("status", statusFilter);

      const res = await fetch(`/api/hr/employees?${queryParams.toString()}`);
      if (!res.ok) throw new Error("Gagal mengambil data karyawan");
      const data = await res.json();
      setEmployees(data);
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, [search, statusFilter]);

  const openNew = () => {
    setEditing({
      nama: "",
      email: "",
      role: "",
      skill: "",
      nomor_hp: "",
      foto_profil: null,
      status_kerja: "Available",
    });
    setShowForm(true);
  };

  const openEdit = (emp: Employee) => {
    setEditing(emp);
    setShowForm(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      // If editing already had a photo, optionally delete old photo first
      if (editing?.foto_profil) {
        await deleteFile(editing.foto_profil).catch(() => {});
      }

      const filePath = await uploadFile(file, "employees/");
      setEditing(prev => prev ? { ...prev, foto_profil: filePath } : null);
      toast.success("Foto profil berhasil diunggah");
    } catch (error: any) {
      toast.error("Gagal mengunggah foto: " + error.message);
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing?.nama || !editing?.email || !editing?.role) {
      toast.error("Nama, Email, dan Role wajib diisi");
      return;
    }

    setSaving(true);
    try {
      const method = editing.id ? "PUT" : "POST";
      const url = editing.id ? `/api/hr/employees/${editing.id}` : "/api/hr/employees";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editing),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal menyimpan karyawan");

      toast.success(editing.id ? "Data karyawan berhasil diperbarui" : "Karyawan berhasil ditambahkan");
      setShowForm(false);
      fetchEmployees();
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (emp: Employee) => {
    if (!confirm(`Apakah Anda yakin ingin menghapus ${emp.nama}?`)) return;

    try {
      // Delete avatar file if exists
      if (emp.foto_profil) {
        await deleteFile(emp.foto_profil).catch(() => {});
      }

      const res = await fetch(`/api/hr/employees/${emp.id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal menghapus karyawan");

      toast.success("Karyawan berhasil dihapus");
      fetchEmployees();
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold">Karyawan & Staff</h1>
          <p className="text-sm text-muted-foreground">Kelola profil karyawan, keterampilan, dan status ketersediaan.</p>
        </div>
        <Button variant="hero" size="sm" onClick={openNew}>
          <Plus className="mr-2 h-4 w-4" /> Tambah Karyawan
        </Button>
      </div>

      {/* Filter and Search */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between bg-muted/20 p-4 rounded-xl border border-border/50">
        <div className="relative w-full sm:max-w-xs">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Cari nama, role, atau skill..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 bg-background/50"
          />
        </div>

        <div className="flex gap-2 w-full sm:w-auto">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="flex h-10 w-full sm:w-40 rounded-md border border-input bg-background px-3 py-2 text-sm"
          >
            <option value="">Semua Status</option>
            {statusOptions.map(s => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Employees Grid */}
      {loading ? (
        <div className="flex justify-center items-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : employees.length === 0 ? (
        <div className="text-center py-20 glass rounded-xl border border-border/50">
          <User className="mx-auto h-12 w-12 text-muted-foreground/50" />
          <h3 className="mt-4 font-semibold text-lg">Belum ada data karyawan</h3>
          <p className="text-muted-foreground text-sm mt-1">Coba sesuaikan pencarian Anda atau tambahkan karyawan baru.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {employees.map((emp) => (
            <div key={emp.id} className="glass rounded-xl p-5 border border-border/50 flex flex-col justify-between hover:border-primary/20 transition-all">
              <div>
                {/* Card Top */}
                <div className="flex items-start justify-between">
                  <div className="flex gap-4 items-center">
                    <EmployeeAvatar fotoProfil={emp.foto_profil} nama={emp.nama} />
                    <div>
                      <h3 className="font-heading font-semibold text-base">{emp.nama}</h3>
                      <p className="text-xs text-primary flex items-center gap-1.5 mt-0.5">
                        <Briefcase className="h-3 w-3" /> {emp.role}
                      </p>
                    </div>
                  </div>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium border ${statusColors[emp.status_kerja]}`}>
                    {emp.status_kerja}
                  </span>
                </div>

                {/* Details */}
                <div className="mt-5 space-y-2 text-xs text-muted-foreground border-t border-border/20 pt-4">
                  <div className="flex items-center gap-2">
                    <Mail className="h-3.5 w-3.5" />
                    <span>{emp.email}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="h-3.5 w-3.5" />
                    <span>{emp.nomor_hp || "-"}</span>
                  </div>
                  {emp.skill && (
                    <div className="flex items-start gap-2 pt-1">
                      <Award className="h-3.5 w-3.5 mt-0.5" />
                      <div className="flex flex-wrap gap-1">
                        {emp.skill.split(",").map((s, idx) => (
                          <span key={idx} className="bg-primary/5 text-primary border border-primary/10 rounded px-1.5 py-0.5 text-[10px]">
                            {s.trim()}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Actions */}
              <div className="mt-6 flex justify-end gap-2 border-t border-border/20 pt-4">
                <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-muted" onClick={() => openEdit(emp)}>
                  <Pencil className="h-4 w-4 text-muted-foreground hover:text-foreground" />
                </Button>
                <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-destructive/10" onClick={() => handleDelete(emp)}>
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Dialog Form */}
      {showForm && editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/70 p-4">
          <div className="glass rounded-xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto border border-border/50">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-heading font-semibold text-lg">
                {editing.id ? "Edit Profil" : "Tambah"} Karyawan
              </h2>
              <button onClick={() => setShowForm(false)}>
                <X className="h-5 w-5 text-muted-foreground hover:text-foreground" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              {/* Photo Upload */}
              <div className="flex items-center gap-4 bg-muted/10 p-3 rounded-lg border border-border/30">
                <div className="relative">
                  <EmployeeAvatar fotoProfil={editing.foto_profil || null} nama={editing.nama || "?"} />
                  <label className="absolute -bottom-1 -right-1 h-6 w-6 rounded-full bg-primary hover:bg-primary/80 flex items-center justify-center cursor-pointer border border-background shadow-lg">
                    <Camera className="h-3 w-3 text-white" />
                    <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} disabled={uploading} />
                  </label>
                </div>
                <div>
                  <h4 className="text-xs font-semibold">Foto Profil</h4>
                  <p className="text-[10px] text-muted-foreground">Rekomendasi rasio 1:1, maks 2MB.</p>
                  {uploading && <span className="text-[10px] text-primary animate-pulse">Mengunggah...</span>}
                </div>
              </div>

              <div>
                <label className="text-xs font-medium mb-1 block">Nama Lengkap *</label>
                <Input
                  required
                  value={editing.nama || ""}
                  onChange={(e) => setEditing({ ...editing, nama: e.target.value })}
                />
              </div>

              <div>
                <label className="text-xs font-medium mb-1 block">Email *</label>
                <Input
                  required
                  type="email"
                  value={editing.email || ""}
                  onChange={(e) => setEditing({ ...editing, email: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-medium mb-1 block">Role / Jabatan *</label>
                  <Input
                    required
                    placeholder="Contoh: Web Developer"
                    value={editing.role || ""}
                    onChange={(e) => setEditing({ ...editing, role: e.target.value })}
                  />
                </div>

                <div>
                  <label className="text-xs font-medium mb-1 block">Nomor HP</label>
                  <Input
                    placeholder="Contoh: 0812345678"
                    value={editing.nomor_hp || ""}
                    onChange={(e) => setEditing({ ...editing, nomor_hp: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-medium mb-1 block">Keterampilan / Skill (Pisahkan dengan koma)</label>
                <Input
                  placeholder="Contoh: React, TypeScript, Node.js"
                  value={editing.skill || ""}
                  onChange={(e) => setEditing({ ...editing, skill: e.target.value })}
                />
              </div>

              {editing.id && (
                <div>
                  <label className="text-xs font-medium mb-1 block">Status Kerja</label>
                  <select
                    value={editing.status_kerja || "Available"}
                    onChange={(e) => setEditing({ ...editing, status_kerja: e.target.value })}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  >
                    {statusOptions.map(s => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
              )}

              <div className="flex gap-3 pt-4">
                <Button type="submit" variant="hero" className="flex-1" disabled={saving || uploading}>
                  {saving ? "Menyimpan..." : "Simpan"}
                </Button>
                <Button type="button" variant="outline" className="flex-1" onClick={() => setShowForm(false)} disabled={saving}>
                  Batal
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

import { sql } from "@/lib/neonClient";
import { useEffect } from "react";
import { useState } from "react";
import { type Service } from "@/data/services";
import { useServices } from "@/hooks/useServices";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, X, UploadCloud, Loader2, Image as ImageIcon } from "lucide-react";
import { uploadFile, getFileUrl, deleteFile } from "@/lib/minio";

export default function AdminServices() {
  const [list, setList] = useState<Service[]>([]);
  const [editing, setEditing] = useState<Service | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const emptyService: Service = { id: "", title: "", description: "", shortDesc: "", price: "", duration: "", icon: "Globe", features: [], category: "Development", imagePath: "" };

  useEffect(() => {
    fetchServices();
  }, []);

  async function fetchServices() {
    try {
      const data = await sql`SELECT * FROM services ORDER BY created_at DESC`;
      const mapped = data.map((item: any) => ({
        id: item.id,
        title: item.name,
        description: item.long_description,
        shortDesc: item.short_description,
        price: item.price,
        duration: item.duration,
        category: item.category,
        imagePath: item.image_path || "",
        icon: "Globe",
        features: []
      }));
      setList(mapped);
    } catch (error) {
      console.error(error);
    }
  }

  const loadPreview = async (path: string) => {
    if (!path) {
      setPreviewUrl(null);
      return;
    }
    try {
      const url = await getFileUrl(path);
      setPreviewUrl(url);
    } catch (err) {
      console.error("Failed to load preview:", err);
    }
  };

  const openNew = () => { 
    setEditing({ ...emptyService, id: `svc-${Date.now()}` }); 
    setPreviewUrl(null);
    setShowForm(true); 
  };
  
  const openEdit = (s: Service) => { 
    setEditing({ ...s }); 
    if (s.imagePath) loadPreview(s.imagePath);
    else setPreviewUrl(null);
    setShowForm(true); 
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploadingImage(true);
      const path = await uploadFile(file, 'services/');
      setEditing(prev => prev ? { ...prev, imagePath: path } : null);
      await loadPreview(path);
      toast.success("Gambar berhasil diunggah.");
    } catch (err: any) {
      toast.error("Gagal mengunggah gambar.");
      console.error(err);
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSave = async () => {
    if (!editing?.title) {
      toast.error("Nama layanan wajib diisi.");
      return;
    }

    const exists = list.find((s) => s.id === editing.id);

    try {
      if (exists) {
        // UPDATE
        await sql`
          UPDATE services
          SET name = ${editing.title},
              short_description = ${editing.shortDesc},
              long_description = ${editing.description},
              price = ${editing.price},
              duration = ${editing.duration},
              category = ${editing.category},
              image_path = ${editing.imagePath || null}
          WHERE id = ${editing.id}
        `;
        toast.success("Layanan diperbarui.");
      } else {
        // INSERT
        await sql`
          INSERT INTO services (id, name, short_description, long_description, price, duration, category, image_path)
          VALUES (gen_random_uuid(), ${editing.title}, ${editing.shortDesc}, ${editing.description}, ${editing.price}, ${editing.duration}, ${editing.category}, ${editing.imagePath || null})
        `;
        toast.success("Layanan ditambahkan.");
      }

      await fetchServices(); // refresh dari database
      setShowForm(false);
      setEditing(null);
    } catch (err) {
      console.error(err);
      toast.error("Gagal menyimpan data.");
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await sql`DELETE FROM services WHERE id = ${id}`;
      await fetchServices();
      toast.success("Layanan dihapus.");
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-heading text-2xl font-bold">Kelola Layanan</h1>
        <Button variant="hero" size="sm" onClick={openNew}><Plus className="mr-2 h-4 w-4" /> Tambah</Button>
      </div>

      {/* Modal Form */}
      {showForm && editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/70 p-4">
          <div className="glass rounded-2xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-heading font-semibold">{list.find((s) => s.id === editing.id) ? "Edit" : "Tambah"} Layanan</h2>
              <button onClick={() => setShowForm(false)}><X className="h-5 w-5 text-muted-foreground" /></button>
            </div>
            <div className="space-y-4">
              <div><label className="text-sm font-medium mb-1 block">Nama Layanan *</label><Input value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} /></div>
              <div><label className="text-sm font-medium mb-1 block">Deskripsi Singkat</label><Input value={editing.shortDesc} onChange={(e) => setEditing({ ...editing, shortDesc: e.target.value })} /></div>
              <div><label className="text-sm font-medium mb-1 block">Deskripsi Lengkap</label><Textarea rows={3} value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} /></div>
              
              <div>
                <label className="text-sm font-medium mb-1 block">Gambar/Foto Layanan</label>
                <div className="flex items-center gap-4">
                  {previewUrl ? (
                    <div className="relative w-24 h-24 rounded-md overflow-hidden border">
                      <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
                      <button 
                        onClick={() => { setEditing({ ...editing, imagePath: "" }); setPreviewUrl(null); }}
                        className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 shadow-sm hover:bg-red-600 transition-colors"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ) : (
                    <div className="w-24 h-24 rounded-md border-2 border-dashed border-gray-300 flex items-center justify-center bg-gray-50 text-gray-400">
                      <ImageIcon className="w-8 h-8" />
                    </div>
                  )}
                  
                  <div className="flex-1">
                    <input 
                      type="file" 
                      id="service-image-upload" 
                      className="hidden" 
                      accept="image/*"
                      onChange={handleImageUpload} 
                    />
                    <label 
                      htmlFor="service-image-upload" 
                      className="cursor-pointer inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none ring-offset-background border border-input hover:bg-accent hover:text-accent-foreground h-10 py-2 px-4"
                    >
                      {uploadingImage ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <UploadCloud className="w-4 h-4 mr-2" />}
                      {uploadingImage ? "Mengunggah..." : "Pilih Foto"}
                    </label>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div><label className="text-sm font-medium mb-1 block">Harga</label><Input value={editing.price} onChange={(e) => setEditing({ ...editing, price: e.target.value })} /></div>
                <div><label className="text-sm font-medium mb-1 block">Durasi</label><Input value={editing.duration} onChange={(e) => setEditing({ ...editing, duration: e.target.value })} /></div>
              </div>
              <div><label className="text-sm font-medium mb-1 block">Kategori</label><Input value={editing.category} onChange={(e) => setEditing({ ...editing, category: e.target.value })} /></div>
              <div className="flex gap-2">
                <Button variant="hero" onClick={handleSave} className="flex-1">Simpan</Button>
                <Button variant="outline" onClick={() => setShowForm(false)} className="flex-1">Batal</Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="glass rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border/50">
                <th className="text-left py-3 px-4 font-medium text-muted-foreground">Layanan</th>
                <th className="text-left py-3 px-4 font-medium text-muted-foreground hidden sm:table-cell">Kategori</th>
                <th className="text-left py-3 px-4 font-medium text-muted-foreground hidden md:table-cell">Harga</th>
                <th className="text-left py-3 px-4 font-medium text-muted-foreground hidden md:table-cell">Durasi</th>
                <th className="text-right py-3 px-4 font-medium text-muted-foreground">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {list.map((s) => (
                <tr key={s.id} className="border-b border-border/30">
                  <td className="py-3 px-4 font-medium">{s.title}</td>
                  <td className="py-3 px-4 text-muted-foreground hidden sm:table-cell">{s.category}</td>
                  <td className="py-3 px-4 text-muted-foreground hidden md:table-cell">{s.price}</td>
                  <td className="py-3 px-4 text-muted-foreground hidden md:table-cell">{s.duration}</td>
                  <td className="py-3 px-4 text-right">
                    <div className="flex gap-1 justify-end">
                      <Button variant="ghost" size="icon" onClick={() => openEdit(s)}><Pencil className="h-4 w-4" /></Button>
                      <Button variant="ghost" size="icon" onClick={() => handleDelete(s.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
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

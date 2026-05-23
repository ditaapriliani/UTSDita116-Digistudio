import React, { useState, useEffect } from "react";
import { toast } from "sonner";
import { Plus, Trash2, Calendar, ClipboardList, Briefcase, CheckCircle, AlertCircle, RefreshCw, X, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface Employee {
  id: string;
  nama: string;
  role: string;
  skill: string;
  status_kerja: string;
}

interface Order {
  id: string;
  order_code: string;
  customer: string;
  service: string;
}

interface TaskAssignment {
  id: string;
  employeeId: string;
  orderId: string;
  taskName: string;
  status: string;
  created_at: string;
  employee: Employee;
  order: Order;
}

const taskStatuses = ["Pending", "On Progress", "Revision", "Completed"];

const statusColors: Record<string, string> = {
  Pending: "bg-warning/20 text-warning border-warning/30",
  "On Progress": "bg-primary/20 text-primary border-primary/30",
  Revision: "bg-destructive/20 text-destructive border-destructive/30",
  Completed: "bg-success/20 text-success border-success/30",
};

export default function HRTasks() {
  const [tasks, setTasks] = useState<TaskAssignment[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  // Form State
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState("");
  const [selectedOrder, setSelectedOrder] = useState("");
  const [taskName, setTaskName] = useState("");
  const [filterSuitableOnly, setFilterSuitableOnly] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [tasksRes, empRes, ordersRes] = await Promise.all([
        fetch("/api/hr/tasks"),
        fetch("/api/hr/employees"),
        fetch("/api/hr/orders"),
      ]);

      if (!tasksRes.ok || !empRes.ok || !ordersRes.ok) {
        throw new Error("Gagal memuat data dari server");
      }

      const [tasksData, empData, ordersData] = await Promise.all([
        tasksRes.json(),
        empRes.json(),
        ordersRes.json(),
      ]);

      setTasks(tasksData);
      setEmployees(empData);
      setOrders(ordersData);
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const getIsEmployeeSuitable = (emp: Employee, serviceName: string) => {
    if (!serviceName) return true;
    const serviceLower = serviceName.toLowerCase();
    const roleLower = (emp.role || "").toLowerCase();
    const skillLower = (emp.skill || "").toLowerCase();

    if (serviceLower.includes("web") || serviceLower.includes("dev") || serviceLower.includes("sistem") || serviceLower.includes("app") || serviceLower.includes("aplikasi")) {
      return roleLower.includes("developer") || roleLower.includes("web") || roleLower.includes("programmer") || roleLower.includes("dev") ||
             skillLower.includes("react") || skillLower.includes("node") || skillLower.includes("php") || skillLower.includes("code") || skillLower.includes("html") || skillLower.includes("css") || skillLower.includes("js") || skillLower.includes("javascript") || skillLower.includes("laravel");
    }
    if (serviceLower.includes("design") || serviceLower.includes("desain") || serviceLower.includes("logo") || serviceLower.includes("ui") || serviceLower.includes("ux") || serviceLower.includes("branding")) {
      return roleLower.includes("designer") || roleLower.includes("desain") || roleLower.includes("ui") || roleLower.includes("ux") || roleLower.includes("graphic") ||
             skillLower.includes("figma") || skillLower.includes("design") || skillLower.includes("photoshop") || skillLower.includes("illustrator") || skillLower.includes("corel");
    }
    if (serviceLower.includes("video") || serviceLower.includes("edit") || serviceLower.includes("animasi") || serviceLower.includes("motion")) {
      return roleLower.includes("editor") || roleLower.includes("video") || roleLower.includes("animator") ||
             skillLower.includes("premiere") || skillLower.includes("after effects") || skillLower.includes("editing") || skillLower.includes("cut");
    }
    if (serviceLower.includes("marketing") || serviceLower.includes("seo") || serviceLower.includes("iklan") || serviceLower.includes("content") || serviceLower.includes("sosmed")) {
      return roleLower.includes("marketing") || roleLower.includes("copywriter") || roleLower.includes("seo") || roleLower.includes("content") ||
             skillLower.includes("seo") || skillLower.includes("ads") || skillLower.includes("writing") || skillLower.includes("instagram") || skillLower.includes("tiktok");
    }
    return true;
  };

  const activeOrderObj = orders.find(o => o.id === selectedOrder);

  const displayedEmployees = employees.filter(emp => {
    if (selectedOrder && filterSuitableOnly) {
      return getIsEmployeeSuitable(emp, activeOrderObj?.service || "");
    }
    return true;
  });

  const handleAssign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEmployee || !selectedOrder || !taskName.trim()) {
      toast.error("Semua field wajib diisi");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/hr/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          employeeId: selectedEmployee,
          orderId: selectedOrder,
          taskName: taskName.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal membuat penugasan");

      toast.success("Tugas berhasil ditugaskan ke karyawan");
      setShowForm(false);
      setSelectedEmployee("");
      setSelectedOrder("");
      setTaskName("");
      fetchData();
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (taskId: string, newStatus: string) => {
    try {
      const res = await fetch(`/api/hr/tasks/${taskId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal memperbarui status");

      toast.success(`Status tugas diperbarui menjadi ${newStatus}`);
      fetchData();
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const handleDelete = async (taskId: string) => {
    if (!confirm("Apakah Anda yakin ingin menghapus tugas ini?")) return;

    try {
      const res = await fetch(`/api/hr/tasks/${taskId}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal menghapus tugas");

      toast.success("Tugas berhasil dihapus");
      fetchData();
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold">Penugasan Proyek (Tasks)</h1>
          <p className="text-sm text-muted-foreground">Assign karyawan ke order/proyek aktif dan pantau progres tugas.</p>
        </div>
        <Button variant="hero" size="sm" onClick={() => setShowForm(true)}>
          <Plus className="mr-2 h-4 w-4" /> Tugaskan Proyek
        </Button>
      </div>

      {/* Task List */}
      {loading ? (
        <div className="flex justify-center items-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : tasks.length === 0 ? (
        <div className="text-center py-20 glass rounded-xl border border-border/50">
          <ClipboardList className="mx-auto h-12 w-12 text-muted-foreground/50" />
          <h3 className="mt-4 font-semibold text-lg">Belum ada penugasan aktif</h3>
          <p className="text-muted-foreground text-sm mt-1">Gunakan tombol "Tugaskan Proyek" di atas untuk memulai.</p>
        </div>
      ) : (
        <div className="glass rounded-xl overflow-hidden border border-border/50">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border/50 text-muted-foreground text-xs uppercase bg-muted/10">
                  <th className="text-left py-3.5 px-4 font-semibold">Tugas / Task</th>
                  <th className="text-left py-3.5 px-4 font-semibold">Order / Layanan</th>
                  <th className="text-left py-3.5 px-4 font-semibold">Karyawan (Role)</th>
                  <th className="text-left py-3.5 px-4 font-semibold">Status Tugas</th>
                  <th className="text-right py-3.5 px-4 font-semibold">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {tasks.map((task) => (
                  <tr key={task.id} className="border-b border-border/20 hover:bg-muted/5 transition-colors">
                    <td className="py-4 px-4 font-medium">
                      <div className="flex items-center gap-2">
                        <ClipboardList className="h-4 w-4 text-primary/70" />
                        <span>{task.taskName}</span>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      {task.order ? (
                        <div>
                          <div className="font-mono text-xs text-primary">{task.order.order_code}</div>
                          <div className="text-xs text-muted-foreground mt-0.5">{task.order.service} ({task.order.customer})</div>
                        </div>
                      ) : (
                        <span className="text-destructive text-xs">Order Tidak Ditemukan</span>
                      )}
                    </td>
                    <td className="py-4 px-4">
                      {task.employee ? (
                        <div>
                          <div className="font-semibold">{task.employee.nama}</div>
                          <div className="text-xs text-muted-foreground mt-0.5">{task.employee.role}</div>
                        </div>
                      ) : (
                        <span className="text-destructive text-xs">Karyawan Dihapus</span>
                      )}
                    </td>
                    <td className="py-4 px-4">
                      <select
                        value={task.status}
                        onChange={(e) => handleStatusChange(task.id, e.target.value)}
                        className={`text-xs font-semibold px-2.5 py-1.5 rounded border bg-background/80 ${statusColors[task.status]}`}
                      >
                        {taskStatuses.map((st) => (
                          <option key={st} value={st} className="bg-background text-foreground">
                            {st}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-4 px-4 text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 hover:bg-destructive/10 text-destructive"
                        onClick={() => handleDelete(task.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal Form Dialog */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/70 p-4">
          <div className="glass rounded-xl p-6 w-full max-w-md border border-border/50">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-heading font-semibold text-lg">Tugaskan Karyawan</h2>
              <button onClick={() => setShowForm(false)}>
                <X className="h-5 w-5 text-muted-foreground hover:text-foreground" />
              </button>
            </div>

            <form onSubmit={handleAssign} className="space-y-4">
              <div>
                <label className="text-xs font-medium mb-1 block">Pilih Order / Proyek *</label>
                <select
                  required
                  value={selectedOrder}
                  onChange={(e) => {
                    setSelectedOrder(e.target.value);
                    setFilterSuitableOnly(true);
                  }}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  <option value="">Pilih order...</option>
                  {orders.map((ord) => (
                    <option key={ord.id} value={ord.id}>
                      {ord.order_code} - {ord.service} ({ord.customer})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-medium mb-1 block">Pilih Karyawan *</label>
                <select
                  required
                  value={selectedEmployee}
                  onChange={(e) => setSelectedEmployee(e.target.value)}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  <option value="">Pilih karyawan...</option>
                  {displayedEmployees.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.nama} ({emp.role}) - {emp.status_kerja}
                    </option>
                  ))}
                </select>
                {selectedOrder && (
                  <div className="flex items-start gap-2 mt-2">
                    <input
                      type="checkbox"
                      id="filterSuitableOnly"
                      checked={filterSuitableOnly}
                      onChange={(e) => setFilterSuitableOnly(e.target.checked)}
                      className="mt-0.5 rounded border-border text-primary focus:ring-primary"
                    />
                    <label htmlFor="filterSuitableOnly" className="text-[10px] text-muted-foreground select-none cursor-pointer leading-tight">
                      Hanya tampilkan karyawan yang cocok dengan jenis layanan order ({activeOrderObj?.service || ""})
                    </label>
                  </div>
                )}
                <span className="text-[10px] text-muted-foreground mt-1.5 block">
                  Catatan: Karyawan berstatus "Available" disarankan.
                </span>
              </div>

              <div>
                <label className="text-xs font-medium mb-1 block">Nama Tugas / Jobdesc *</label>
                <Input
                  required
                  placeholder="Contoh: Slicing UI Dashboard"
                  value={taskName}
                  onChange={(e) => setTaskName(e.target.value)}
                />
              </div>

              <div className="flex gap-3 pt-4">
                <Button type="submit" variant="hero" className="flex-1" disabled={saving}>
                  {saving ? "Menugaskan..." : "Tugaskan Sekarang"}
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

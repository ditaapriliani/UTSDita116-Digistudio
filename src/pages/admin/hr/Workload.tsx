import React, { useState, useEffect } from "react";
import { toast } from "sonner";
import { BarChart3, Users, Clock, AlertTriangle, CheckCircle, Loader2 } from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
  PieChart,
  Pie,
  Cell,
} from "recharts";

interface EmployeeWorkload {
  name: string;
  role: string;
  status: string;
  activeTasks: number;
  completedTasks: number;
  totalTasks: number;
}

interface WorkloadStats {
  statusCounts: {
    Available: number;
    Busy: number;
    "On Leave": number;
  };
  employeeWorkload: EmployeeWorkload[];
  taskStatusCounts: {
    Pending: number;
    "On Progress": number;
    Revision: number;
    Completed: number;
  };
}

const COLORS = ["hsl(var(--success))", "hsl(var(--warning))", "hsl(var(--muted-foreground))"];
const TASK_COLORS = ["#eab308", "hsl(var(--primary))", "#ef4444", "hsl(var(--success))"];

export default function HRWorkload() {
  const [stats, setStats] = useState<WorkloadStats | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/hr/workload");
      if (!res.ok) throw new Error("Gagal mengambil data statistik");
      const data = await res.json();
      setStats(data);
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="text-center py-20 glass rounded-xl border border-border/50">
        <BarChart3 className="mx-auto h-12 w-12 text-muted-foreground/50" />
        <h3 className="mt-4 font-semibold text-lg">Gagal memuat statistik</h3>
        <p className="text-muted-foreground text-sm mt-1">Silakan coba beberapa saat lagi.</p>
      </div>
    );
  }

  const { statusCounts, employeeWorkload, taskStatusCounts } = stats;

  const totalEmployees = statusCounts.Available + statusCounts.Busy + statusCounts["On Leave"];
  const totalActiveTasks =
    taskStatusCounts.Pending + taskStatusCounts["On Progress"] + taskStatusCounts.Revision;

  // Pie chart data for Employee Status
  const statusPieData = [
    { name: "Available", value: statusCounts.Available },
    { name: "Busy", value: statusCounts.Busy },
    { name: "On Leave", value: statusCounts["On Leave"] },
  ].filter((d) => d.value > 0);

  // Pie chart data for Task Status
  const taskPieData = [
    { name: "Pending", value: taskStatusCounts.Pending },
    { name: "On Progress", value: taskStatusCounts["On Progress"] },
    { name: "Revision", value: taskStatusCounts.Revision },
    { name: "Completed", value: taskStatusCounts.Completed },
  ].filter((d) => d.value > 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="font-heading text-2xl font-bold">Beban Kerja Karyawan</h1>
        <p className="text-sm text-muted-foreground">Statistik, charts, dan visualisasi distribusi tugas karyawan.</p>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: "Total Karyawan",
            value: totalEmployees,
            sub: "Karyawan terdaftar",
            icon: Users,
            color: "text-blue-500",
            bg: "bg-blue-500/10",
          },
          {
            label: "Karyawan Sibuk (Busy)",
            value: statusCounts.Busy,
            sub: "Sedang mengerjakan tugas",
            icon: Clock,
            color: "text-amber-500",
            bg: "bg-amber-500/10",
          },
          {
            label: "Tugas Aktif (Active Tasks)",
            value: totalActiveTasks,
            sub: "Pending, On Progress, Revision",
            icon: AlertTriangle,
            color: "text-primary",
            bg: "bg-primary/10",
          },
          {
            label: "Tugas Selesai",
            value: taskStatusCounts.Completed,
            sub: "Total tugas diselesaikan",
            icon: CheckCircle,
            color: "text-success",
            bg: "bg-success/10",
          },
        ].map((m, idx) => (
          <div key={idx} className="glass rounded-xl p-5 border border-border/50">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs text-muted-foreground font-medium">{m.label}</span>
              <div className={`p-2 rounded-lg ${m.bg} ${m.color}`}>
                <m.icon className="h-4 w-4" />
              </div>
            </div>
            <h3 className="text-2xl font-bold tabular-nums font-heading">{m.value}</h3>
            <p className="text-[10px] text-muted-foreground mt-1 truncate">{m.sub}</p>
          </div>
        ))}
      </div>

      {/* Charts section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Workload per Employee BarChart */}
        <div className="lg:col-span-2 glass rounded-xl p-6 border border-border/50">
          <div className="mb-6">
            <h3 className="font-heading font-semibold text-base">Beban Kerja Individu</h3>
            <p className="text-xs text-muted-foreground">Jumlah tugas aktif vs selesai per karyawan.</p>
          </div>

          <div className="h-[300px]">
            {employeeWorkload.length === 0 ? (
              <div className="flex items-center justify-center h-full text-xs text-muted-foreground italic">
                Belum ada data beban kerja.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={employeeWorkload} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border) / 0.3)" vertical={false} />
                  <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--background))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                    }}
                  />
                  <Legend verticalAlign="top" height={36} iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
                  <Bar dataKey="activeTasks" name="Tugas Aktif" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="completedTasks" name="Selesai" fill="hsl(var(--success))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Employee Status Distribution PieChart */}
        <div className="glass rounded-xl p-6 border border-border/50 flex flex-col justify-between">
          <div>
            <h3 className="font-heading font-semibold text-base">Distribusi Status Karyawan</h3>
            <p className="text-xs text-muted-foreground">Persentase status kerja karyawan.</p>
          </div>

          <div className="h-[220px] relative flex items-center justify-center">
            {statusPieData.length === 0 ? (
              <div className="text-xs text-muted-foreground italic">Belum ada data status.</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusPieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {statusPieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--background))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* Legends */}
          <div className="grid grid-cols-3 gap-2 text-center text-xs pt-4 border-t border-border/20">
            {statusPieData.map((d, index) => (
              <div key={d.name} className="flex flex-col items-center">
                <span className="h-2.5 w-2.5 rounded-full inline-block mb-1" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                <span className="text-[10px] text-muted-foreground font-medium truncate w-full">{d.name}</span>
                <span className="font-bold mt-0.5">{d.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Detail Table */}
      <div className="glass rounded-xl overflow-hidden border border-border/50">
        <div className="p-5 border-b border-border/20">
          <h3 className="font-heading font-semibold text-base">Detail Beban Kerja</h3>
          <p className="text-xs text-muted-foreground">List detail status dan performa penugasan setiap karyawan.</p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border/50 text-muted-foreground text-xs uppercase bg-muted/10">
                <th className="text-left py-3 px-5 font-semibold">Karyawan</th>
                <th className="text-left py-3 px-5 font-semibold">Role / Jabatan</th>
                <th className="text-center py-3 px-5 font-semibold">Status Kerja</th>
                <th className="text-center py-3 px-5 font-semibold">Tugas Aktif</th>
                <th className="text-center py-3 px-5 font-semibold">Tugas Selesai</th>
                <th className="text-center py-3 px-5 font-semibold">Total Tugas</th>
              </tr>
            </thead>
            <tbody>
              {employeeWorkload.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-8 text-xs text-muted-foreground italic">
                    Belum ada data karyawan.
                  </td>
                </tr>
              ) : (
                employeeWorkload.map((emp, idx) => (
                  <tr key={idx} className="border-b border-border/20 hover:bg-muted/5 transition-colors">
                    <td className="py-3 px-5 font-medium">{emp.name}</td>
                    <td className="py-3 px-5 text-muted-foreground">{emp.role}</td>
                    <td className="py-3 px-5 text-center">
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                          emp.status === "Available"
                            ? "bg-success/20 text-success border-success/30"
                            : emp.status === "Busy"
                            ? "bg-warning/20 text-warning border-warning/30"
                            : "bg-muted-foreground/20 text-muted-foreground border-muted-foreground/30"
                        }`}
                      >
                        {emp.status}
                      </span>
                    </td>
                    <td className="py-3 px-5 text-center font-semibold text-primary">{emp.activeTasks}</td>
                    <td className="py-3 px-5 text-center font-semibold text-success">{emp.completedTasks}</td>
                    <td className="py-3 px-5 text-center font-semibold font-mono">{emp.totalTasks}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

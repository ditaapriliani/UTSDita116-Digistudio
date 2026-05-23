import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, AreaChart, Area } from "recharts";
import { TrendingUp, Package, AlertTriangle, CheckCircle2, Download, RefreshCcw, Filter, ShoppingBag, Truck, CalendarDays, Coins } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { sql } from "@/lib/neonClient";

export default function Analysis() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalProcurement: 0,
    monthlyProcurement: 0,
    maxUsageResource: { name: "-", usage: 0 },
    topPlanningItem: { name: "-", cost: 0 },
    totalResources: 0
  });
  const [trendData, setTrendData] = useState<any[]>([]);
  const [highPriorityPlans, setHighPriorityPlans] = useState<any[]>([]);
  const [criticalLogistics, setCriticalLogistics] = useState<any[]>([]);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      // 1. Fetch Procurement Data (Total Cost & Trend)
      const procurements = await sql`SELECT cost, purchase_date FROM procurements ORDER BY purchase_date ASC`;

      if (procurements) {
        const total = procurements.reduce((sum, item) => sum + (item.cost || 0), 0);
        
        const now = new Date();
        const curMonth = now.getMonth();
        const curYear = now.getFullYear();

        const monthly = procurements
          .filter(item => {
            if (!item.purchase_date) return false;
            const d = new Date(item.purchase_date);
            return d.getMonth() === curMonth && d.getFullYear() === curYear;
          })
          .reduce((sum, item) => sum + (item.cost || 0), 0);

        // Group by month for trend
        const months = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agt", "Sep", "Okt", "Nov", "Des"];
        const grouped = procurements.reduce((acc: any, item) => {
          if (!item.purchase_date) return acc;
          const date = new Date(item.purchase_date);
          const month = months[date.getMonth()];
          acc[month] = (acc[month] || 0) + (item.cost || 0);
          return acc;
        }, {});

        const chartData = months.map(m => ({ month: m, amount: grouped[m] || 0 }));
        setTrendData(chartData);
        setStats(prev => ({ ...prev, totalProcurement: total, monthlyProcurement: monthly }));
      }

      // 2. Fetch Logistics Data (Max Usage)
      const logistics = await sql`SELECT resource_name, usage, health FROM logistics_resources ORDER BY usage DESC`;

      if (logistics && logistics.length > 0) {
        setStats(prev => ({
          ...prev,
          maxUsageResource: { name: logistics[0].resource_name || "-", usage: logistics[0].usage || 0 },
          totalResources: logistics.length
        }));
        setCriticalLogistics(logistics.filter(l => (l.usage || 0) > 80 || l.health === 'Critical').slice(0, 5));
      }

      // 3. Fetch Planning Data (Top Cost)
      const planning = await sql`SELECT need_name, estimated_cost, priority, status FROM planning_resources WHERE priority = 'High' ORDER BY estimated_cost DESC`;

      if (planning && planning.length > 0) {
        setStats(prev => ({
          ...prev,
          topPlanningItem: { name: planning[0].need_name || "-", cost: planning[0].estimated_cost || 0 }
        }));
        setHighPriorityPlans(planning.slice(0, 5));
      }

    } catch (error) {
      console.error("Dashboard load error:", error);
      toast.error("Gagal memuat data dashboard");
    } finally {
      setLoading(false);
    }
  };

  // const handleExport = () => {
  //   toast.success("Mengekspor data ke Excel...");
  // };

  const handleRefresh = () => {
    loadDashboardData();
    toast.success("Data berhasil diperbarui");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold font-heading">SCM Analysis</h1>
          <p className="text-sm text-muted-foreground">Ringkasan eksekutif operasional rantai pasok digital</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleRefresh} disabled={loading}>
            <RefreshCcw className={`mr-2 h-4 w-4 ${loading ? "animate-spin" : ""}`} /> Refresh
          </Button>
          {/* <Button variant="hero" size="sm" onClick={handleExport}>
            <Download className="mr-2 h-4 w-4" /> Export Report
          </Button> */}
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            icon: Coins,
            label: "Total Biaya (Bulan Ini)",
            value: `Rp ${(stats.monthlyProcurement / 1000000).toFixed(1)}jt`,
            sub: `Total: Rp ${(stats.totalProcurement / 1000000).toFixed(1)}jt (All-time)`,
            color: "text-emerald-500",
            bg: "bg-emerald-500/10"
          },
          {
            icon: Truck,
            label: "Usage Tertinggi (Logistik)",
            value: `${stats.maxUsageResource.usage}%`,
            sub: stats.maxUsageResource.name,
            color: "text-blue-500",
            bg: "bg-blue-500/10"
          },
          {
            icon: CalendarDays,
            label: "Estimasi Planning Terbesar",
            value: `Rp ${(stats.topPlanningItem.cost / 1000000).toFixed(1)}jt`,
            sub: stats.topPlanningItem.name,
            color: "text-orange-500",
            bg: "bg-orange-500/10"
          },
          {
            icon: Package,
            label: "Total Resource Monitor",
            value: stats.totalResources,
            sub: "Aset dalam pantauan",
            color: "text-purple-500",
            bg: "bg-purple-500/10"
          },
        ].map((stat, i) => (
          <div key={i} className="glass rounded-2xl p-5 border border-white/10 shadow-sm relative overflow-hidden group hover:scale-[1.02] transition-all">
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 rounded-xl ${stat.bg} ${stat.color}`}>
                <stat.icon className="h-5 w-5" />
              </div>
              <TrendingUp className="h-4 w-4 text-muted-foreground/30" />
            </div>
            <p className="text-2xl font-bold tabular-nums font-heading">{stat.value}</p>
            <p className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground mt-1">{stat.label}</p>
            <p className="text-[10px] text-muted-foreground/60 mt-0.5 truncate">{stat.sub}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Trend Chart */}
        <div className="lg:col-span-2 glass rounded-2xl p-6 border border-white/10 shadow-sm">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="font-heading font-semibold">Tren Pengeluaran Bulanan</h3>
              <p className="text-xs text-muted-foreground">Total procurement per bulan (Tahun ini)</p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={trendData}>
              <defs>
                <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border) / 0.3)" vertical={false} />
              <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => `${v / 1000000}jt`} />
              <Tooltip
                contentStyle={{ backgroundColor: "hsl(var(--background))", border: "1px solid hsl(var(--border))", borderRadius: "12px", boxShadow: "0 10px 15px -3px rgb(0 0 0 / 0.1)" }}
                formatter={(value: number) => [`Rp ${value.toLocaleString('id-ID')}`, "Pengeluaran"]}
              />
              <Area type="monotone" dataKey="amount" stroke="hsl(var(--primary))" strokeWidth={3} fillOpacity={1} fill="url(#colorAmount)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Top Planning Items side list */}
        <div className="glass rounded-2xl p-6 border border-white/10 shadow-sm">
          <h3 className="font-heading font-semibold mb-6 flex items-center gap-2">
            <CalendarDays className="h-4 w-4 text-orange-500" />
            Prioritas Planning
          </h3>
          <div className="space-y-4">
            {highPriorityPlans.length > 0 ? highPriorityPlans.map((plan, i) => (
              <div key={i} className="flex items-start justify-between p-3 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 transition-colors">
                <div className="flex flex-col">
                  <span className="text-sm font-medium">{plan.need_name}</span>
                  <span className="text-[10px] uppercase font-bold text-orange-400 tracking-tighter">{plan.priority} Priority</span>
                </div>
                <span className="text-xs font-mono font-bold">Rp {(plan.estimated_cost / 1000000).toFixed(1)}jt</span>
              </div>
            )) : (
              <p className="text-xs text-muted-foreground italic text-center py-10">Belum ada item prioritas tinggi.</p>
            )}
          </div>
          <Button variant="ghost" className="w-full mt-4 text-xs font-bold uppercase tracking-widest text-primary/70 hover:text-primary" size="sm">
            Lihat Semua Planning
          </Button>
        </div>
      </div>

      {/* Critical Logistics Table */}
      <div className="glass rounded-2xl border border-white/10 overflow-hidden shadow-sm">
        <div className="p-6 border-b border-white/5 flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 text-destructive" />
          <h3 className="font-heading font-semibold">Resource Perlu Perhatian (Logistics)</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/5 bg-white/5">
                <th className="text-left py-4 px-6 font-bold uppercase text-[10px] tracking-widest text-muted-foreground">Resource</th>
                <th className="text-left py-4 px-6 font-bold uppercase text-[10px] tracking-widest text-muted-foreground">Status / Usage</th>
                <th className="text-right py-4 px-6 font-bold uppercase text-[10px] tracking-widest text-muted-foreground">Health</th>
              </tr>
            </thead>
            <tbody>
              {criticalLogistics.length > 0 ? criticalLogistics.map((item, i) => (
                <tr key={i} className="border-b border-white/5 hover:bg-white/[0.01] transition-colors">
                  <td className="py-4 px-6 font-medium">{item.resource_name}</td>
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-3">
                      <div className="flex-1 h-1.5 bg-white/5 rounded-full overflow-hidden max-w-[100px]">
                        <div className={`h-full transition-all duration-1000 ${item.usage > 90 ? 'bg-destructive' : 'bg-warning'}`} style={{ width: `${item.usage}%` }} />
                      </div>
                      <span className="text-[11px] font-mono font-bold">{item.usage}%</span>
                    </div>
                  </td>
                  <td className="py-4 px-6 text-right">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${item.health === 'Critical' ? 'bg-destructive/10 text-destructive border-destructive/20' : 'bg-warning/10 text-warning border-warning/20'
                      }`}>
                      {item.health?.toUpperCase() || "ATTENTION"}
                    </span>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={3} className="py-8 text-center text-muted-foreground italic">Semua resource dalam kondisi optimal.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

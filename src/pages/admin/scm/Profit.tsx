import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, Legend, ResponsiveContainer as RC, Cell, PieChart, Pie } from "recharts";
import { DollarSign, TrendingUp, CreditCard, ArrowDown, ArrowUp, Zap, Target, BarChart3, PieChart as PieIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { sql } from "@/lib/neonClient";

export default function Profit() {
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState({
    actualCostMonth: 0,
    plannedBudgetMonth: 0,
    actualCostTotal: 0,
    plannedBudgetTotal: 0,
    varianceMonth: 0,
    efficiencyScore: 0
  });
  const [chartData, setChartData] = useState<any[]>([]);
  const [efficiencyData, setEfficiencyData] = useState<any[]>([]);
  const [categoryData, setCategoryData] = useState<any[]>([]);

  useEffect(() => {
    loadFinancialData();
  }, []);

  const loadFinancialData = async () => {
    setLoading(true);
    try {
      // 1. Fetch Actual Costs (Procurement)
      const procurements = await sql`SELECT cost, purchase_date, item_name FROM procurements`;
      
      // 2. Fetch Planned Budget (Planning)
      const planning = await sql`SELECT estimated_cost, target_date FROM planning_resources`;

      // 3. Fetch Logistics & Service Resources for Efficiency
      const logistics = await sql`SELECT resource_name, usage FROM logistics_resources`;
      const serviceRes = await sql`SELECT resource_name, cost, type FROM service_resources`;

      if (procurements && planning) {
        const now = new Date();
        const curMonth = now.getMonth();
        const curYear = now.getFullYear();

        const actualTotal = procurements.reduce((sum, item) => sum + (item.cost || 0), 0);
        const plannedTotal = planning.reduce((sum, item) => sum + (item.estimated_cost || 0), 0);
        
        const actualMonth = procurements
          .filter(p => {
            const d = new Date(p.purchase_date);
            return d.getMonth() === curMonth && d.getFullYear() === curYear;
          })
          .reduce((sum, item) => sum + (item.cost || 0), 0);

        const plannedMonth = planning
          .filter(p => {
            if (!p.target_date) return false;
            const d = new Date(p.target_date);
            return d.getMonth() === curMonth && d.getFullYear() === curYear;
          })
          .reduce((sum, item) => sum + (item.estimated_cost || 0), 0);

        setSummary({
          actualCostMonth: actualMonth,
          plannedBudgetMonth: plannedMonth,
          actualCostTotal: actualTotal,
          plannedBudgetTotal: plannedTotal,
          varianceMonth: plannedMonth - actualMonth,
          efficiencyScore: 0 // Will be updated below
        });

        // Chart Data: Compare monthly
        const months = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agt", "Sep", "Okt", "Nov", "Des"];
        const monthlyActual = procurements.reduce((acc: any, item) => {
          const m = months[new Date(item.purchase_date).getMonth()];
          acc[m] = (acc[m] || 0) + item.cost;
          return acc;
        }, {});

        const monthlyPlanned = planning.reduce((acc: any, item) => {
          if (!item.target_date) return acc;
          const m = months[new Date(item.target_date).getMonth()];
          acc[m] = (acc[m] || 0) + item.estimated_cost;
          return acc;
        }, {});

        const combined = months.map(m => ({
          month: m,
          Actual: monthlyActual[m] || 0,
          Planned: monthlyPlanned[m] || 0
        }));
        setChartData(combined);
      }

      // Efficiency Logic: Join Logistics and Service Resources (Fuzzy Matching)
      if (logistics && serviceRes) {
        const merged = logistics.map(log => {
          const res = serviceRes.find(s => 
            s.resource_name.toLowerCase().trim() === log.resource_name.toLowerCase().trim() ||
            s.resource_name.toLowerCase().includes(log.resource_name.toLowerCase()) ||
            log.resource_name.toLowerCase().includes(s.resource_name.toLowerCase())
          );
          
          const cost = res && res.cost > 0 ? res.cost : null; 
          
          if (!cost) return null; // Skip if no cost data to avoid "ngawur" scores

          const score = (log.usage / (cost / 100000)) * 10; 
          return {
            name: log.resource_name,
            usage: log.usage,
            cost: cost,
            score: Math.min(Math.round(score), 100), // Cap at 100
            type: res?.type || "Unknown"
          };
        }).filter(Boolean).sort((a: any, b: any) => b.score - a.score);

        setEfficiencyData(merged);
        
        if (merged.length > 0) {
           setSummary(prev => ({ ...prev, efficiencyScore: merged[0].score }));
        }

        // Group by category for Pie Chart
        const catMap = serviceRes.reduce((acc: any, item) => {
          acc[item.type] = (acc[item.type] || 0) + item.cost;
          return acc;
        }, {});
        setCategoryData(Object.keys(catMap).map(key => ({ name: key, value: catMap[key] })));
      }

    } catch (error) {
      console.error("Financial data load error:", error);
      toast.error("Gagal memuat data keuangan");
    } finally {
      setLoading(false);
    }
  };

  const COLORS = ['#6366f1', '#a855f7', '#ec4899', '#f43f5e', '#eab308'];

  return (
    <div className="space-y-6 text-foreground">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold font-heading">SCM Financial Insights</h1>
          <p className="text-sm text-muted-foreground">Analisis profitabilitas, efisiensi resource, dan variansi budget</p>
        </div>
        <Button variant="outline" size="sm" onClick={loadFinancialData} disabled={loading}>
          <TrendingUp className={`mr-2 h-4 w-4 ${loading ? "animate-spin" : ""}`} /> Refresh Data
        </Button>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { 
            icon: Target, 
            label: "Budget Bln Ini", 
            value: `Rp ${(summary.plannedBudgetMonth / 1000000).toFixed(1)}jt`, 
            sub: `Total: Rp ${(summary.plannedBudgetTotal / 1000000).toFixed(1)}jt`,
            color: "text-blue-500", 
            bg: "bg-blue-500/10" 
          },
          { 
            icon: CreditCard, 
            label: "Aktual Bln Ini", 
            value: `Rp ${(summary.actualCostMonth / 1000000).toFixed(1)}jt`, 
            sub: `Total: Rp ${(summary.actualCostTotal / 1000000).toFixed(1)}jt`,
            color: "text-purple-500", 
            bg: "bg-purple-500/10" 
          },
          { 
            icon: DollarSign, 
            label: "Monthly Variance", 
            value: `Rp ${(Math.abs(summary.varianceMonth) / 1000000).toFixed(1)}jt`, 
            sub: summary.varianceMonth >= 0 ? "Saving bulan ini" : "Over budget bulan ini",
            color: summary.varianceMonth >= 0 ? "text-emerald-500" : "text-destructive", 
            bg: summary.varianceMonth >= 0 ? "bg-emerald-500/10" : "bg-destructive/10" 
          },
          { 
            icon: Zap, 
            label: "Resource Efficiency", 
            value: summary.efficiencyScore > 0 ? `${summary.efficiencyScore}/100` : "-", 
            sub: efficiencyData.length > 0 ? `Best: ${efficiencyData[0].name}` : "No match found",
            color: "text-yellow-500", 
            bg: "bg-yellow-500/10" 
          },
        ].map((item, i) => (
          <div key={i} className="glass rounded-2xl p-6 border border-white/10 shadow-sm hover:scale-[1.02] transition-transform group">
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 rounded-2xl ${item.bg} ${item.color}`}>
                <item.icon className="h-6 w-6" />
              </div>
              {i === 2 && (summary.varianceMonth >= 0 ? <ArrowUp className="h-4 w-4 text-emerald-500" /> : <ArrowDown className="h-4 w-4 text-destructive" />)}
            </div>
            <p className="text-3xl font-bold tabular-nums font-heading tracking-tight mb-1">{item.value}</p>
            <p className="text-xs uppercase font-bold tracking-widest text-muted-foreground">{item.label}</p>
            <p className="text-[10px] text-muted-foreground/60 mt-1 truncate">{item.sub}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Actual vs Planned Chart */}
        <div className="lg:col-span-2 glass rounded-2xl p-6 border border-white/10 shadow-sm">
          <h3 className="font-heading font-semibold mb-6 flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-primary" />
            Comparison: Actual vs Planned Budget
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border) / 0.3)" vertical={false} />
              <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `${val/1000000}jt`} />
              <Tooltip
                contentStyle={{ backgroundColor: "hsl(var(--background))", border: "1px solid hsl(var(--border))", borderRadius: "12px" }}
                formatter={(val: number) => `Rp ${val.toLocaleString('id-ID')}`}
              />
              <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px' }} />
              <Bar dataKey="Planned" fill="#6366f1" radius={[4, 4, 0, 0]} barSize={20} />
              <Bar dataKey="Actual" fill="#ec4899" radius={[4, 4, 0, 0]} barSize={20} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Cost Distribution Pie */}
        <div className="glass rounded-2xl p-6 border border-white/10 shadow-sm">
          <h3 className="font-heading font-semibold mb-6 flex items-center gap-2">
            <PieIcon className="h-4 w-4 text-purple-500" />
            Spending Distribution
          </h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={categoryData}
                innerRadius={60}
                outerRadius={80}
                paddingAngle={5}
                dataKey="value"
              >
                {categoryData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="transparent" />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{ backgroundColor: "hsl(var(--background))", border: "1px solid hsl(var(--border))", borderRadius: "12px" }}
                formatter={(val: number) => `Rp ${val.toLocaleString('id-ID')}`}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="mt-4 space-y-2">
            {categoryData.map((item, i) => (
              <div key={i} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                  <span className="text-muted-foreground">{item.name}</span>
                </div>
                <span className="font-bold">Rp {(item.value / 1000000).toFixed(1)}jt</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Resource Efficiency Table */}
      <div className="glass rounded-2xl p-6 border border-white/10 shadow-sm">
        <h3 className="font-heading font-semibold mb-4">Resource Efficiency Ranking (Usage vs Cost)</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border/50 text-muted-foreground">
                <th className="text-left py-4 px-2 font-medium uppercase text-[10px] tracking-widest">Resource Name</th>
                <th className="text-left py-4 px-2 font-medium uppercase text-[10px] tracking-widest">Type</th>
                <th className="text-center py-4 px-2 font-medium uppercase text-[10px] tracking-widest">Usage</th>
                <th className="text-right py-4 px-2 font-medium uppercase text-[10px] tracking-widest">Monthly Cost</th>
                <th className="text-right py-4 px-2 font-medium uppercase text-[10px] tracking-widest">Efficiency Score</th>
              </tr>
            </thead>
            <tbody>
              {efficiencyData.length > 0 ? efficiencyData.map((res, i) => (
                <tr key={i} className="group border-b border-border/30 hover:bg-white/[0.02] transition-colors">
                  <td className="py-4 px-2 font-medium">{res.name}</td>
                  <td className="py-4 px-2">
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-white/5 border border-white/5">{res.type}</span>
                  </td>
                  <td className="py-4 px-2">
                    <div className="flex items-center justify-center gap-2">
                       <div className="w-16 h-1 bg-white/5 rounded-full overflow-hidden">
                          <div className="h-full bg-primary" style={{ width: `${res.usage}%` }} />
                       </div>
                       <span className="text-[11px] font-mono">{res.usage}%</span>
                    </div>
                  </td>
                  <td className="py-4 px-2 text-right font-mono font-bold">
                    Rp {res.cost.toLocaleString("id-ID")}
                  </td>
                  <td className="py-4 px-2 text-right">
                    <span className={`text-xs font-bold ${res.score > 70 ? 'text-emerald-500' : res.score > 40 ? 'text-yellow-500' : 'text-destructive'}`}>
                      {res.score}/100
                    </span>
                  </td>
                </tr>
              )) : (
                <tr>
                   <td colSpan={5} className="py-12 text-center text-muted-foreground italic">
                      Gagal melakukan kalkulasi efisiensi. Pastikan nama resource di Logistics dan Service Resources sama persis.
                   </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

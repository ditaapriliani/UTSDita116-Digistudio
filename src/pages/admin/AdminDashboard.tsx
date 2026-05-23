import { useEffect, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { topServices } from "@/data/admin-data";
import { ShoppingCart, Users, Package, TrendingUp } from "lucide-react";
import { sql } from "@/lib/neonClient";

const statusColor: Record<string, string> = {
  pending: "bg-warning/20 text-warning",
  in_progress: "bg-primary/20 text-primary",
  completed: "bg-success/20 text-success",
  cancelled: "bg-destructive/20 text-destructive",
};

export default function AdminDashboard() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const data = await sql`SELECT * FROM orders ORDER BY id DESC`;
        if (data) setOrders(data);
      } catch (error) {
        console.error("Error fetching orders:", error);
      }
      setLoading(false);
    };

    fetchOrders();
  }, []);

  const totalOrder = orders.length;

  const currentMonthDate = new Date();
  const currentMonth = currentMonthDate.getMonth();
  const currentYear = currentMonthDate.getFullYear();

  // Calculate revenue (excluding cancelled orders)
  const revenue = orders
    .filter(o => o.status !== "cancelled")
    .reduce((sum, o) => sum + (o.total || 0), 0);

  // Group by month for chart
  const months = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agt", "Sep", "Okt", "Nov", "Des"];
  const chartDataMap: Record<string, { month: string; orders: number; revenue: number }> = {};
  
  months.forEach(m => {
    chartDataMap[m] = { month: m, orders: 0, revenue: 0 };
  });

  orders.forEach(o => {
    // If created_at is available, use it. Otherwise use current date as fallback.
    const dateStr = o.created_at || new Date().toISOString();
    const date = new Date(dateStr);
    
    if (date.getFullYear() === currentYear) {
      const monthName = months[date.getMonth()];
      if (chartDataMap[monthName]) {
        chartDataMap[monthName].orders += 1;
        chartDataMap[monthName].revenue += (o.total || 0);
      }
    }
  });

  // Filter to show up to current month so chart doesn't look empty for future months
  const orderChartData = months.map(m => chartDataMap[m]).filter((_, i) => i <= currentMonth);

  const summaryCards = [
    { icon: ShoppingCart, label: "Total Order", value: totalOrder.toString(), change: "" },
    { icon: Users, label: "Total Customer", value: "80+", change: "" },
    { icon: Package, label: "Layanan Aktif", value: "6", change: "" },
    { icon: TrendingUp, label: "Total Revenue", value: `Rp ${revenue.toLocaleString("id-ID")}`, change: "" },
  ];

  const recentOrders = orders.slice(0, 5);

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="font-heading text-2xl font-bold">Dashboard</h1>

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {summaryCards.map((c) => (
          <div key={c.label} className="glass rounded-xl p-5">
            <div className="flex items-center justify-between mb-3">
              <c.icon className="h-5 w-5 text-primary" />
              {c.change && <span className="text-xs text-success font-medium">{c.change}</span>}
            </div>
            <p className="font-heading text-2xl font-bold">{c.value}</p>
            <p className="text-xs text-muted-foreground">{c.label}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Chart */}
        <div className="glass rounded-xl p-6">
          <h3 className="font-heading font-semibold mb-4">Order per Bulan (Tahun Ini)</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={orderChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(235 15% 18%)" />
              <XAxis dataKey="month" stroke="hsl(220 10% 55%)" fontSize={12} />
              <YAxis stroke="hsl(220 10% 55%)" fontSize={12} />
              <Tooltip
                contentStyle={{ backgroundColor: "hsl(235 25% 10%)", border: "1px solid hsl(235 15% 18%)", borderRadius: "8px", color: "hsl(220 20% 90%)" }}
                formatter={(value: number, name: string) => [
                  name === "revenue" ? `Rp ${value.toLocaleString("id-ID")}` : value,
                  name === "revenue" ? "Revenue" : "Orders"
                ]}
              />
              <Bar dataKey="orders" fill="hsl(239 84% 67%)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Top Services */}
        <div className="glass rounded-xl p-6">
          <h3 className="font-heading font-semibold mb-4">Layanan Terlaris</h3>
          <div className="space-y-3">
            {topServices.map((s, i) => (
              <div key={s.name} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-bold text-muted-foreground w-5">{i + 1}.</span>
                  <span className="text-sm font-medium">{s.name}</span>
                </div>
                <span className="text-sm text-muted-foreground">{s.orders} order</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="glass rounded-xl p-6">
        <h3 className="font-heading font-semibold mb-4">Order Terbaru</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border/50">
                <th className="text-left py-3 px-2 font-medium text-muted-foreground">ID</th>
                <th className="text-left py-3 px-2 font-medium text-muted-foreground">Customer</th>
                <th className="text-left py-3 px-2 font-medium text-muted-foreground">Layanan</th>
                <th className="text-left py-3 px-2 font-medium text-muted-foreground">Status</th>
                <th className="text-right py-3 px-2 font-medium text-muted-foreground">Total</th>
              </tr>
            </thead>
            <tbody>
              {recentOrders.map((o) => (
                <tr key={o.id} className="border-b border-border/30">
                  <td className="py-3 px-2 font-mono text-xs">{o.order_code || o.id}</td>
                  <td className="py-3 px-2">{o.customer}</td>
                  <td className="py-3 px-2">{o.service}</td>
                  <td className="py-3 px-2">
                    <span className={`text-xs font-medium rounded-full px-2 py-0.5 ${statusColor[o.status] || statusColor.pending}`}>
                      {o.status ? o.status.replace("_", " ") : "pending"}
                    </span>
                  </td>
                  <td className="py-3 px-2 text-right font-medium">Rp {o.total?.toLocaleString("id-ID")}</td>
                </tr>
              ))}
              {recentOrders.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-4 text-center text-muted-foreground">Belum ada order.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

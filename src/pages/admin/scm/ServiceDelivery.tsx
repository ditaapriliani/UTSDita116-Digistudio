import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from "recharts";
import { Smile, CheckCircle, Clock, XCircle, MoreVertical, Check, MessageSquare, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

const fulfillmentTrend = [
  { month: "Jan", rate: 94 },
  { month: "Feb", rate: 96 },
  { month: "Mar", rate: 95 },
  { month: "Apr", rate: 98 },
];

const csatData = [
  { subject: "Kualitas", A: 120, fullMark: 150 },
  { subject: "Kecepatan", A: 98, fullMark: 150 },
  { subject: "Keramahan", A: 150, fullMark: 150 },
  { subject: "Akurasi", A: 140, fullMark: 150 },
  { subject: "Harga", A: 110, fullMark: 150 },
];

const initialTasks = [
  { id: "FL-101", task: "QC Check - Order #9912", priority: "High", status: "Pending" },
  { id: "FL-102", task: "Packaging - Order #9913", priority: "Medium", status: "Ongoing" },
  { id: "FL-103", task: "Courier Pickup - Order #9910", priority: "High", status: "Pending" },
  { id: "FL-104", task: "Labels Print - Order #9915", priority: "Low", status: "Completed" },
];

export default function ServiceDelivery() {
  const [tasks, setTasks] = useState(initialTasks);

  const toggleTaskStatus = (id: string) => {
    setTasks(tasks.map(t => {
      if (t.id === id) {
        const nextStatus = t.status === "Pending" ? "Ongoing" : t.status === "Ongoing" ? "Completed" : "Pending";
        toast.info(`Status ${id} diperbarui ke ${nextStatus}`);
        return { ...t, status: nextStatus };
      }
      return t;
    }));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-heading text-2xl font-bold font-heading">SCM Service Delivery</h1>
        <Button variant="hero" size="sm">
          <CheckCircle className="mr-2 h-4 w-4" /> Baru Tugas Fulfillment
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { icon: CheckCircle, label: "Total Fulfillment", value: "98.5%", color: "text-success", bg: "bg-success/10" },
          { icon: Clock, label: "On-Time Fulfillment", value: "95.2%", color: "text-primary", bg: "bg-primary/10" },
          { icon: Smile, label: "CSAT Score", value: "4.8/5.0", color: "text-secondary", bg: "bg-secondary/10" },
          { icon: XCircle, label: "Return Rate", value: "0.4%", color: "text-destructive", bg: "bg-destructive/10" },
        ].map((item, i) => (
          <div key={i} className="glass rounded-xl p-5 border border-white/10 shadow-sm transition-all hover:scale-105">
            <div className={`p-2 w-fit rounded-full mb-3 ${item.bg} ${item.color}`}>
              <item.icon className="h-5 w-5" />
            </div>
            <p className="text-2xl font-bold tabular-nums font-heading tracking-tight">{item.value}</p>
            <p className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground">{item.label}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Fulfillment Tasks */}
        <div className="lg:col-span-2 glass rounded-xl p-6 border border-white/10 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 p-6 opacity-5 pointer-events-none">
            <CheckCircle className="h-32 w-32" />
          </div>
          <h3 className="font-heading font-semibold mb-6 flex items-center justify-between">
            Tugas Fulfillment Aktif
            <span className="text-[10px] font-bold px-2 py-0.5 bg-primary/20 text-primary rounded-full">{tasks.filter(t => t.status !== 'Completed').length} Pending</span>
          </h3>
          <div className="space-y-3">
            {tasks.map((task) => (
              <div key={task.id} className="flex items-center justify-between p-3 rounded-lg bg-white/5 border border-white/5 hover:border-white/20 transition-all group">
                <div className="flex items-center gap-4">
                  <button onClick={() => toggleTaskStatus(task.id)} className={`h-5 w-5 rounded-md border-2 flex items-center justify-center transition-colors ${task.status === 'Completed' ? 'bg-success border-success text-white' : 'border-white/20 hover:border-primary'
                    }`}>
                    {task.status === 'Completed' && <Check className="h-3 w-3 stroke-[3]" />}
                  </button>
                  <div>
                    <h4 className={`text-sm font-medium ${task.status === 'Completed' ? 'line-through opacity-50' : ''}`}>{task.task}</h4>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-[10px] font-mono text-muted-foreground uppercase">{task.id}</span>
                      <span className="text-[8px] opacity-20">•</span>
                      <span className={`text-[10px] uppercase font-bold ${task.priority === 'High' ? 'text-destructive' : task.priority === 'Medium' ? 'text-warning' : 'text-success'
                        }`}>{task.priority} Priority</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-[10px] font-bold uppercase tracking-widest px-2 py-1 rounded-md ${task.status === 'Completed' ? 'bg-success/10 text-success' :
                      task.status === 'Ongoing' ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'
                    }`}>{task.status}</span>
                  <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100"><MoreVertical className="h-4 w-4" /></Button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* CSAT Chart */}
        <div className="glass rounded-xl p-6 border border-white/10 shadow-sm">
          <h3 className="font-heading font-semibold mb-6">Service Performance</h3>
          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="70%" data={csatData}>
                <PolarGrid stroke="hsl(var(--border) / 0.5)" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 10, fontWeight: "bold" }} />
                <Radar
                  name="CSAT"
                  dataKey="A"
                  stroke="hsl(var(--primary))"
                  fill="hsl(var(--primary))"
                  fillOpacity={0.5}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 pt-4 border-t border-white/5 space-y-2">
            <div className="flex justify-between text-[11px]">
              <span className="text-muted-foreground">Rata-rata Respon</span>
              <span className="font-bold">1.5 Jam</span>
            </div>
            <div className="flex justify-between text-[11px]">
              <span className="text-muted-foreground">Fulfillment Score</span>
              <span className="font-bold text-success">98.2 / 100</span>
            </div>
          </div>
        </div>
      </div>

      {/* Feedback Feed */}
      <div className="glass rounded-xl p-6 border border-white/10 shadow-sm relative overflow-hidden">
        <h3 className="font-heading font-semibold mb-6 flex items-center gap-2">
          <MessageSquare className="h-4 w-4 text-secondary" /> Umpan Balik Terbaru
        </h3>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[
            { id: "ORD-9921", customer: "Budi Santoso", rating: 5, comment: "Pengiriman sangat cepat, packing rapi dan aman.", date: "2 jam lalu" },
            { id: "ORD-9918", customer: "Siti Aminah", rating: 4, comment: "Barang sesuai pesanan, kurir sangat ramah.", date: "5 jam lalu" },
            { id: "ORD-9915", customer: "Andi Wijaya", rating: 5, comment: "Layanan premium memuaskan sekali.", date: "Kemarin" },
          ].map((feedback, idx) => (
            <div key={idx} className="p-4 rounded-xl bg-background/40 border border-white/5 hover:border-white/10 transition-all relative group">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className="h-7 w-7 rounded-full bg-primary/20 flex items-center justify-center text-[10px] font-bold text-primary">
                    {feedback.customer[0]}
                  </div>
                  <div>
                    <h4 className="text-xs font-bold leading-none">{feedback.customer}</h4>
                    <span className="text-[9px] text-muted-foreground uppercase font-mono tracking-tighter">{feedback.id}</span>
                  </div>
                </div>
                <span className="text-[9px] text-muted-foreground uppercase font-bold tracking-widest">{feedback.date}</span>
              </div>
              <div className="flex items-center gap-0.5 mb-2">
                {[...Array(5)].map((_, i) => (
                  <span key={i} className={`text-[10px] ${i < feedback.rating ? "text-secondary" : "text-white/10"}`}>★</span>
                ))}
              </div>
              <p className="text-xs text-foreground/70 italic leading-relaxed">"{feedback.comment}"</p>
              <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <Button variant="ghost" size="icon" className="h-6 w-6"><X className="h-3 w-3" /></Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

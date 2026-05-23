import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Mail, Phone, MapPin, Clock, Send, MessageCircle, HelpCircle, CheckCircle2, ChevronRight } from "lucide-react";
import { useServices } from "@/hooks/useServices";

const contactDetails = {
  whatsapp: "+62 821 2074 9529",
  whatsappNumber: "6282120749529",
  email: "hello@digistudio.id",
  address: "Jl. Creative Hub No. 12, Malang, Indonesia",
  hours: "Senin - Jumat: 09:00 - 18:00 WIB",
  description: "DigiStudio adalah creative agency digital dan ERP jasa kreatif yang berdedikasi untuk membantu bisnis Anda tumbuh melalui pengembangan website premium, desain branding, custom ERP, dan dukungan IT yang andal."
};

const defaultServices = [
  "Website Development",
  "Desain Logo & Branding",
  "Aplikasi Mobile",
  "Custom ERP / Software",
  "Maintenance IT & Cloud"
];

const budgetOptions = [
  "< Rp 5.000.000",
  "Rp 5.000.000 - Rp 15.000.000",
  "Rp 15.000.000 - Rp 50.000.000",
  "Rp 50.000.000 - Rp 100.000.000",
  "> Rp 100.000.000"
];

const deadlineOptions = [
  "< 1 Bulan",
  "1 - 2 Bulan",
  "2 - 4 Bulan",
  "> 4 Bulan"
];

const benefits = [
  "Konsultasi gratis & profesional dengan tim IT Expert",
  "Rekomendasi solusi & tech stack paling relevan untuk bisnis Anda",
  "Estimasi biaya & timeline pengerjaan yang transparan",
  "Desain modern & performa sistem cepat berstandar industri"
];

export default function Contact() {
  const { services, isLoading } = useServices();
  const [form, setForm] = useState({
    name: "",
    service: "",
    budget: "",
    deadline: "",
    requirements: ""
  });

  const uniqueServiceTitles = services.length > 0
    ? services.map(s => s.title)
    : defaultServices;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name) {
      toast.error("Nama lengkap wajib diisi.");
      return;
    }
    if (!form.service) {
      toast.error("Silakan pilih layanan yang ingin Anda konsultasikan.");
      return;
    }
    if (!form.requirements) {
      toast.error("Mohon isi deskripsi kebutuhan proyek Anda.");
      return;
    }

    const message = `Halo DigiStudio, saya ingin konsultasi project *${form.service}*.

Berikut detail request saya:
• *Nama*: ${form.name}
• *Layanan*: ${form.service}
• *Estimasi Budget*: ${form.budget || "Belum ditentukan"}
• *Target Deadline*: ${form.deadline || "Belum ditentukan"}

*Detail Kebutuhan*:
${form.requirements}`;

    const encodedMessage = encodeURIComponent(message);
    const waUrl = `https://wa.me/${contactDetails.whatsappNumber}?text=${encodedMessage}`;

    toast.success("Form valid! Mengalihkan ke WhatsApp admin...");
    setTimeout(() => {
      window.open(waUrl, "_blank");
    }, 800);
  };

  return (
    <section className="relative py-24 overflow-hidden">
      {/* Background gradients */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,hsl(239_84%_67%/0.08),transparent_50%)]" />
      <div className="absolute top-1/2 left-0 w-72 h-72 bg-primary/5 rounded-full blur-3xl pointer-events-none" />

      <div className="container mx-auto px-4 relative z-10">
        {/* Header */}
        <div className="max-w-3xl mx-auto text-center mb-16">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 text-xs font-medium text-primary mb-4">
            <MessageCircle className="h-3 w-3" /> Hubungi Tim Ahli Kami
          </div>
          <h1 className="font-heading text-4xl md:text-5xl font-bold tracking-tight mb-4">
            Konsultasi & <span className="gradient-text">Request Project</span>
          </h1>
          <p className="text-muted-foreground text-base max-w-xl mx-auto leading-relaxed">
            Punya ide proyek hebat? Silakan isi form di bawah. Anda akan diarahkan langsung ke WhatsApp admin kami untuk memulai diskusi instan.
          </p>
        </div>

        {/* Content Grid */}
        <div className="grid gap-12 lg:grid-cols-12 max-w-6xl mx-auto items-start">
          {/* Left Column: Info & Description */}
          <div className="lg:col-span-5 space-y-8">
            <div className="glass rounded-2xl p-6 md:p-8 space-y-6">
              <h2 className="font-heading text-xl font-bold text-foreground">
                DigiStudio Agency
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {contactDetails.description}
              </p>

              <hr className="border-border/50" />

              <div className="space-y-4">
                {/* WhatsApp */}
                <div className="flex items-start gap-4">
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-green-500/10 shrink-0">
                    <Phone className="h-5 w-5 text-green-500" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">WhatsApp Bisnis</p>
                    <a
                      href={`https://wa.me/${contactDetails.whatsappNumber}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm font-medium text-foreground hover:text-primary transition-colors inline-flex items-center gap-1 mt-0.5"
                    >
                      {contactDetails.whatsapp}
                      <ChevronRight className="h-3 w-3" />
                    </a>
                  </div>
                </div>

                {/* Email */}
                <div className="flex items-start gap-4">
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 shrink-0">
                    <Mail className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Email Perusahaan</p>
                    <a href={`mailto:${contactDetails.email}`} className="text-sm font-medium text-foreground hover:text-primary transition-colors mt-0.5 block">
                      {contactDetails.email}
                    </a>
                  </div>
                </div>

                {/* Address */}
                <div className="flex items-start gap-4">
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 shrink-0">
                    <MapPin className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Alamat Kantor</p>
                    <p className="text-sm font-medium text-foreground mt-0.5">{contactDetails.address}</p>
                  </div>
                </div>

                {/* Hours */}
                <div className="flex items-start gap-4">
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 shrink-0">
                    <Clock className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Jam Operasional</p>
                    <p className="text-sm font-medium text-foreground mt-0.5">{contactDetails.hours}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Benefits box */}
            <div className="glass rounded-2xl p-6 md:p-8 space-y-4 border-l-4 border-l-primary">
              <h3 className="font-heading text-lg font-bold">Mengapa Konsultasi di DigiStudio?</h3>
              <div className="space-y-3">
                {benefits.map((b, idx) => (
                  <div key={idx} className="flex items-start gap-3">
                    <CheckCircle2 className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                    <p className="text-sm text-muted-foreground leading-relaxed">{b}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Form */}
          <div className="lg:col-span-7">
            <form onSubmit={handleSubmit} className="glass rounded-2xl p-6 md:p-8 space-y-6 shadow-xl relative">
              <h2 className="font-heading text-2xl font-bold text-foreground mb-2">Formulir Konsultasi Proyek</h2>
              <p className="text-sm text-muted-foreground">Silakan lengkapi detail rencana proyek Anda untuk mendapatkan kalkulasi estimasi terbaik.</p>

              <div className="space-y-5">
                {/* Nama */}
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Nama Lengkap *</label>
                  <Input
                    placeholder="Nama Anda"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="bg-secondary/40 border-border/60 focus:border-primary"
                  />
                </div>

                {/* Layanan */}
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Layanan yang Diinginkan *</label>
                  <select
                    value={form.service}
                    onChange={(e) => setForm({ ...form, service: e.target.value })}
                    className="flex h-10 w-full rounded-md border border-border/60 bg-secondary/40 px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 text-foreground"
                  >
                    <option value="" className="bg-card text-muted-foreground">Pilih Layanan...</option>
                    {uniqueServiceTitles.map((title) => (
                      <option key={title} value={title} className="bg-card text-foreground">
                        {title}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  {/* Budget */}
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">Estimasi Budget Proyek</label>
                    <select
                      value={form.budget}
                      onChange={(e) => setForm({ ...form, budget: e.target.value })}
                      className="flex h-10 w-full rounded-md border border-border/60 bg-secondary/40 px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 text-foreground"
                    >
                      <option value="" className="bg-card text-muted-foreground">Pilih Range Budget...</option>
                      {budgetOptions.map((opt) => (
                        <option key={opt} value={opt} className="bg-card text-foreground">
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Deadline */}
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">Target Waktu Pengerjaan</label>
                    <select
                      value={form.deadline}
                      onChange={(e) => setForm({ ...form, deadline: e.target.value })}
                      className="flex h-10 w-full rounded-md border border-border/60 bg-secondary/40 px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 text-foreground"
                    >
                      <option value="" className="bg-card text-muted-foreground">Pilih Estimasi Waktu...</option>
                      {deadlineOptions.map((opt) => (
                        <option key={opt} value={opt} className="bg-card text-foreground">
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Kebutuhan */}
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Detail Kebutuhan Proyek *</label>
                  <Textarea
                    placeholder="Ceritakan gambaran besar kebutuhan project Anda, seperti fitur utama yang diinginkan, platform target, referensi, dll..."
                    rows={5}
                    value={form.requirements}
                    onChange={(e) => setForm({ ...form, requirements: e.target.value })}
                    className="bg-secondary/40 border-border/60 focus:border-primary leading-relaxed"
                  />
                </div>
              </div>

              {/* Submit CTA */}
              <Button type="submit" variant="hero" size="lg" className="w-full bg-green-600 hover:bg-green-700 text-white flex items-center justify-center gap-2 mt-4 shadow-green-900/20">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L0 24l6.335-1.662c1.746.953 3.71 1.458 5.705 1.459h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                </svg>
                Mulai Konsultasi via WhatsApp
              </Button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}

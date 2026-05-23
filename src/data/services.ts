export interface Service {
  id: string;
  title: string;
  description: string;
  shortDesc: string;
  price: string;
  duration: string;
  icon: string;
  features: string[];
  category: string;
  imagePath?: string;
}

export const services: Service[] = [
  {
    id: "website-development",
    title: "Website Development",
    shortDesc: "Custom website yang responsif & modern",
    description: "Kami membangun website profesional dengan performa tinggi, SEO-friendly, dan responsif di semua perangkat. Mulai dari landing page hingga web application yang kompleks.",
    price: "Mulai Rp 5.000.000",
    duration: "2-4 Minggu",
    icon: "Globe",
    features: ["Desain custom responsif", "SEO optimization", "CMS integration", "SSL & hosting setup", "Training penggunaan"],
    category: "Development",
  },
  {
    id: "logo-design",
    title: "Desain Logo",
    shortDesc: "Logo unik yang mencerminkan brand kamu",
    description: "Desain logo profesional yang memorable dan versatile. Kami menghadirkan identitas visual yang kuat untuk brand kamu dengan proses kolaboratif.",
    price: "Mulai Rp 2.000.000",
    duration: "5-7 Hari",
    icon: "Palette",
    features: ["3 konsep desain", "Unlimited revisi", "File format lengkap", "Brand guideline dasar", "Mockup presentasi"],
    category: "Design",
  },
  {
    id: "branding-service",
    title: "Branding Service",
    shortDesc: "Identitas brand yang konsisten & kuat",
    description: "Paket branding lengkap mulai dari logo, color palette, tipografi, hingga brand guideline. Bangun identitas visual yang kohesif untuk bisnis kamu.",
    price: "Mulai Rp 8.000.000",
    duration: "2-3 Minggu",
    icon: "Sparkles",
    features: ["Logo & variasi", "Color palette", "Typography system", "Brand guideline book", "Stationery design", "Social media kit"],
    category: "Design",
  },
  {
    id: "it-maintenance",
    title: "Maintenance IT",
    shortDesc: "Support & pemeliharaan sistem IT",
    description: "Layanan maintenance berkala untuk menjaga performa website dan sistem IT kamu. Monitoring 24/7, backup rutin, dan support teknis.",
    price: "Mulai Rp 1.500.000/bln",
    duration: "Bulanan",
    icon: "Shield",
    features: ["Monitoring 24/7", "Backup harian", "Security update", "Bug fixing", "Performance optimization", "Priority support"],
    category: "Support",
  },
  {
    id: "ui-ux-design",
    title: "UI/UX Design",
    shortDesc: "Desain antarmuka yang intuitif",
    description: "Desain user interface dan user experience yang berfokus pada kebutuhan pengguna. Wireframe, prototype, hingga desain final yang siap dikembangkan.",
    price: "Mulai Rp 4.000.000",
    duration: "1-3 Minggu",
    icon: "Layout",
    features: ["User research", "Wireframing", "Hi-fi prototype", "Usability testing", "Design system"],
    category: "Design",
  },
  {
    id: "mobile-app",
    title: "Mobile App Development",
    shortDesc: "Aplikasi mobile cross-platform",
    description: "Pengembangan aplikasi mobile untuk Android & iOS menggunakan teknologi cross-platform yang efisien dan berkualitas tinggi.",
    price: "Mulai Rp 15.000.000",
    duration: "4-8 Minggu",
    icon: "Smartphone",
    features: ["Cross-platform", "UI/UX design", "API integration", "Push notification", "App store submission"],
    category: "Development",
  },
];

export const testimonials = [
  {
    id: "1",
    name: "Rina Hartono",
    role: "CEO, Tokomas Digital",
    content: "Website yang dibangun sangat profesional dan performa tinggi. Tim sangat responsif dan hasil akhirnya melampaui ekspektasi kami.",
    rating: 5,
  },
  {
    id: "2",
    name: "Budi Santoso",
    role: "Founder, Kreasi Studio",
    content: "Branding service mereka luar biasa! Logo dan guideline yang dibuat sangat konsisten dan mencerminkan visi brand kami dengan sempurna.",
    rating: 5,
  },
  {
    id: "3",
    name: "Dewi Anggraini",
    role: "Marketing Director, PT Maju Jaya",
    content: "Layanan maintenance IT sangat membantu. Monitoring 24/7 dan support yang cepat membuat kami tenang menjalankan bisnis.",
    rating: 5,
  },
];

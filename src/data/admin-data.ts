export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  createdAt: string;
}

export interface Order {
  id: string;
  customerId: string;
  customerName: string;
  serviceId: string;
  serviceName: string;
  status: "pending" | "in_progress" | "completed" | "cancelled";
  totalPrice: number;
  notes: string;
  createdAt: string;
}

export const mockCustomers: Customer[] = [
  { id: "C001", name: "Rina Hartono", email: "rina@tokomas.com", phone: "081234567890", company: "Tokomas Digital", createdAt: "2026-01-15" },
  { id: "C002", name: "Budi Santoso", email: "budi@kreasi.id", phone: "081234567891", company: "Kreasi Studio", createdAt: "2026-02-01" },
  { id: "C003", name: "Dewi Anggraini", email: "dewi@majujaya.co.id", phone: "081234567892", company: "PT Maju Jaya", createdAt: "2026-02-20" },
  { id: "C004", name: "Ahmad Fauzi", email: "ahmad@techno.id", phone: "081234567893", company: "Techno Solutions", createdAt: "2026-03-05" },
  { id: "C005", name: "Siti Nurhaliza", email: "siti@modestyle.com", phone: "081234567894", company: "Mode Style", createdAt: "2026-03-15" },
];

export const mockOrders: Order[] = [
  { id: "ORD001", customerId: "C001", customerName: "Rina Hartono", serviceId: "website-development", serviceName: "Website Development", status: "completed", totalPrice: 7500000, notes: "E-commerce website", createdAt: "2026-01-20" },
  { id: "ORD002", customerId: "C002", customerName: "Budi Santoso", serviceId: "branding-service", serviceName: "Branding Service", status: "in_progress", totalPrice: 10000000, notes: "Full rebranding", createdAt: "2026-02-10" },
  { id: "ORD003", customerId: "C003", customerName: "Dewi Anggraini", serviceId: "it-maintenance", serviceName: "Maintenance IT", status: "in_progress", totalPrice: 1500000, notes: "Monthly maintenance", createdAt: "2026-03-01" },
  { id: "ORD004", customerId: "C004", customerName: "Ahmad Fauzi", serviceId: "mobile-app", serviceName: "Mobile App Development", status: "pending", totalPrice: 20000000, notes: "Inventory app", createdAt: "2026-03-20" },
  { id: "ORD005", customerId: "C005", customerName: "Siti Nurhaliza", serviceId: "logo-design", serviceName: "Desain Logo", status: "completed", totalPrice: 3000000, notes: "Fashion brand logo", createdAt: "2026-03-25" },
  { id: "ORD006", customerId: "C001", customerName: "Rina Hartono", serviceId: "ui-ux-design", serviceName: "UI/UX Design", status: "pending", totalPrice: 5000000, notes: "Dashboard redesign", createdAt: "2026-04-01" },
];

export const orderChartData = [
  { month: "Jan", orders: 4, revenue: 25000000 },
  { month: "Feb", orders: 6, revenue: 38000000 },
  { month: "Mar", orders: 8, revenue: 52000000 },
  { month: "Apr", orders: 5, revenue: 30000000 },
];

export const topServices = [
  { name: "Website Development", orders: 12, revenue: 90000000 },
  { name: "Branding Service", orders: 8, revenue: 80000000 },
  { name: "Desain Logo", orders: 15, revenue: 30000000 },
  { name: "Maintenance IT", orders: 10, revenue: 15000000 },
  { name: "UI/UX Design", orders: 6, revenue: 24000000 },
];

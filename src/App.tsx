import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";

import { PublicLayout } from "@/layouts/PublicLayout";
import { AdminLayout } from "@/layouts/AdminLayout";

import Index from "./pages/Index";
import Services from "./pages/Services";
import ServiceDetail from "./pages/ServiceDetail";
import OrderForm from "./pages/OrderForm";
import Contact from "./pages/Contact";
import NotFound from "./pages/NotFound";
import TestUpload from "./pages/TestUpload";

import AdminLogin from "./pages/admin/AdminLogin";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminServicesPage from "./pages/admin/AdminServicesPage";
import AdminCustomers from "./pages/admin/AdminCustomers";
import AdminOrders from "./pages/admin/AdminOrders";

// SCM Pages
import SCMResources from "./pages/admin/scm/ServiceResources";
import SCMPlanning from "./pages/admin/scm/Planning";
import SCMProcurement from "./pages/admin/scm/Procurement";
import SCMLogistics from "./pages/admin/scm/Logistics";
import SCMAnalysis from "./pages/admin/scm/Analysis";
import SCMProfit from "./pages/admin/scm/Profit";

// HR Pages
import HREmployees from "./pages/admin/hr/Employees";
import HRTasks from "./pages/admin/hr/Tasks";
import HRWorkload from "./pages/admin/hr/Workload";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          {/* Public */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<Index />} />
            <Route path="/services" element={<Services />} />
            <Route path="/services/:id" element={<ServiceDetail />} />
            <Route path="/order" element={<OrderForm />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/test-upload" element={<TestUpload />} />
          </Route>

          {/* Admin */}
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path="services" element={<AdminServicesPage />} />
            <Route path="customers" element={<AdminCustomers />} />
            <Route path="orders" element={<AdminOrders />} />
            
            {/* SCM Routes */}
            <Route path="scm/resources" element={<SCMResources />} />
            <Route path="scm/planning" element={<SCMPlanning />} />
            <Route path="scm/procurement" element={<SCMProcurement />} />
            <Route path="scm/logistics" element={<SCMLogistics />} />
            <Route path="scm/analysis" element={<SCMAnalysis />} />
            <Route path="scm/profit" element={<SCMProfit />} />

            {/* HR Routes */}
            <Route path="hr/employees" element={<HREmployees />} />
            <Route path="hr/tasks" element={<HRTasks />} />
            <Route path="hr/workload" element={<HRWorkload />} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;

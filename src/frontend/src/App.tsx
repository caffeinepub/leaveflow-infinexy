import { Toaster } from "@/components/ui/sonner";
import { Loader2 } from "lucide-react";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import AdminDashboard from "./pages/AdminDashboard";
import EmployeeDashboard from "./pages/EmployeeDashboard";
import LoginPage from "./pages/LoginPage";

function AppInner() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-navy">
        <div className="text-center space-y-4">
          <Loader2 className="h-10 w-10 animate-spin text-primary mx-auto" />
          <p className="text-white/70 text-sm font-medium">
            Loading LeaveFlow...
          </p>
        </div>
      </div>
    );
  }

  if (!user) return <LoginPage />;
  if ("Admin" in user.role) return <AdminDashboard />;
  return <EmployeeDashboard />;
}

export default function App() {
  return (
    <AuthProvider>
      <AppInner />
      <Toaster richColors position="top-right" />
    </AuthProvider>
  );
}

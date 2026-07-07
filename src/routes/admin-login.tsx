import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { Eye, EyeOff, ShieldAlert, LogOut } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";
import { useAuth } from "@/hooks/use-auth";

export const Route = createFileRoute("/admin-login")({
  component: AdminLoginPage,
});

function AdminLoginPage() {
  const navigate = useNavigate();
  const { user, isAdmin, loading, signOut, mockAdminLogin } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // If already logged in and is admin, redirect to admin dashboard
  useEffect(() => {
    if (!loading && user && isAdmin) {
      navigate({ to: "/admin" });
    }
  }, [user, isAdmin, loading, navigate]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error("Please fill in all fields.");
      return;
    }

    if (email === "admin@silverpoint.in" && password === "password123") {
      mockAdminLogin();
      toast.success("Welcome back, Administrator (Mock Mode).");
      navigate({ to: "/admin" });
      return;
    }

    setSubmitting(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;

      // Let's explicitly fetch the profile here to check the role quickly
      const { data: profile, error: profileError } = await supabase
        .from("customers")
        .select("role")
        .eq("id", data.user.id)
        .maybeSingle();

      if (profileError) throw profileError;

      if (profile?.role === "admin") {
        toast.success("Welcome back, Administrator.");
        navigate({ to: "/admin" });
      } else {
        // Not an admin
        await supabase.auth.signOut();
        toast.error("Unauthorized. You do not have admin privileges.");
      }
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Invalid email or password.");
      await supabase.auth.signOut();
    } finally {
      setSubmitting(false);
    }
  };

  // If a regular user is logged in but tries to access this page
  if (!loading && user && !isAdmin) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center p-5">
        <div className="max-w-md w-full bg-[#111111] border border-red-500/20 p-10 shadow-2xl text-center space-y-6">
          <ShieldAlert className="h-16 w-16 text-red-500 mx-auto" />
          <h1 className="font-serif text-2xl text-white">Access Restricted</h1>
          <p className="text-sm text-gray-400">
            You are currently logged in as a regular customer. You must sign out and log in with an administrator account to access this area.
          </p>
          <button
            onClick={() => signOut()}
            className="flex items-center justify-center gap-2 w-full bg-red-500/10 text-red-500 border border-red-500/20 py-3 text-xs uppercase tracking-widest hover:bg-red-500 hover:text-white transition-all duration-300"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center p-5 relative overflow-hidden">
      {/* Background Decorative Elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-gold/5 rounded-full blur-[100px]" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-gold/5 rounded-full blur-[100px]" />

      <div className="w-full max-w-md z-10">
        <div className="bg-[#111111] border border-[#222222] p-8 md:p-12 shadow-2xl">
          <div className="text-center mb-10">
            <ShieldAlert className="h-10 w-10 text-gold mx-auto mb-4 opacity-80" />
            <h1 className="font-serif text-3xl text-white mb-2">Admin Portal</h1>
            <p className="text-xs uppercase tracking-widest text-gray-500">Silver Point Management</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6" noValidate>
            <div>
              <label className="block text-xs uppercase tracking-widest text-gray-400 mb-2">
                Administrator Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@silverpoint.in"
                className="w-full bg-[#1a1a1a] border border-[#333333] rounded-sm px-4 py-3 focus:outline-none focus:border-gold transition-colors text-white placeholder:text-gray-600"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-widest text-gray-400 mb-2">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-[#1a1a1a] border border-[#333333] rounded-sm px-4 py-3 pr-10 focus:outline-none focus:border-gold transition-colors text-white placeholder:text-gray-600"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3 text-gray-500 hover:text-white transition-colors"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-gold text-[#0a0a0a] py-4 text-xs font-bold uppercase tracking-widest hover:bg-white transition-colors duration-300 disabled:opacity-50 disabled:cursor-not-allowed mt-4"
            >
              {submitting ? "Authenticating..." : "Secure Login"}
            </button>
          </form>
        </div>
        
        <div className="mt-8 text-center text-xs text-gray-600">
          &copy; {new Date().getFullYear()} Silver Point. All rights reserved.
        </div>
      </div>
    </div>
  );
}

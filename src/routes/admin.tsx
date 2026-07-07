import { createFileRoute, Link, Outlet, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { LayoutDashboard, ShoppingBag, ArrowLeft, LogOut, Menu, X, Shield, Package } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/admin")({
  component: AdminLayout,
});

function AdminLayout() {
  const { user, loading, isAdmin, signOut } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!loading && (!user || !isAdmin)) {
      toast.error("Access denied. Admin privileges required.");
      navigate({ to: "/admin-login" });
    }
  }, [user, loading, isAdmin, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-gold border-t-transparent rounded-full animate-spin" />
          <p className="text-sm uppercase tracking-widest text-muted-foreground">Verifying credentials...</p>
        </div>
      </div>
    );
  }

  // Double check authorization
  if (!user || !isAdmin) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-5">
        <div className="max-w-md w-full bg-white border border-border p-8 text-center space-y-6">
          <Shield className="h-12 w-12 text-destructive mx-auto" />
          <h1 className="font-serif text-2xl text-charcoal">Unauthorized Access</h1>
          <p className="text-sm text-muted-foreground">
            This area is restricted to administrators of Silver Point.
          </p>
          <Link
            to="/admin-login"
            className="inline-block bg-charcoal text-background px-8 py-3 text-xs uppercase tracking-widest hover:bg-gold hover:text-charcoal transition-colors duration-200"
          >
            Go to Admin Login
          </Link>
        </div>
      </div>
    );
  }

  const sidebarLinks = [
    { to: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
    { to: "/admin/orders", label: "Orders", icon: Package, exact: false },
    { to: "/admin/products", label: "Products", icon: ShoppingBag, exact: false },
  ];

  return (
    <div className="min-h-screen bg-[#F8F5F0] text-charcoal flex flex-col md:flex-row">
      {/* DESKTOP SIDEBAR */}
      <aside className="hidden md:flex flex-col w-64 bg-[#1a1a1a] text-background shrink-0">
        <div className="h-16 flex items-center px-6 border-b border-background/10">
          <Link to="/" className="font-serif text-lg tracking-[0.2em] uppercase text-gold hover:opacity-90 transition-opacity">
            Silver Point Admin
          </Link>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-2">
          {sidebarLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              activeProps={{ className: "bg-[#2a2a2a] text-gold" }}
              activeOptions={{ exact: link.exact }}
              className="flex items-center gap-3 px-4 py-3 text-sm font-medium tracking-wide rounded-sm text-background/80 hover:bg-[#222222] hover:text-gold transition-all duration-200"
            >
              <link.icon className="h-4 w-4" />
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="p-4 border-t border-background/10 space-y-2">
          <Link
            to="/"
            className="flex items-center gap-3 px-4 py-3 text-xs uppercase tracking-widest text-background/60 hover:text-background transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Shop
          </Link>
          <button
            onClick={signOut}
            className="w-full flex items-center gap-3 px-4 py-3 text-xs uppercase tracking-widest text-destructive hover:text-red-400 transition-colors text-left cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>
      </aside>

      {/* MOBILE HEADER */}
      <header className="md:hidden h-16 bg-[#1a1a1a] text-background px-5 flex items-center justify-between border-b border-background/10 z-40 sticky top-0">
        <span className="font-serif text-lg tracking-[0.2em] uppercase text-gold">
          Silver Point Admin
        </span>
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
          className="text-background hover:text-gold transition-colors"
        >
          {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </header>

      {/* MOBILE SIDEBAR NAV */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-x-0 top-16 bg-[#1a1a1a] text-background border-b border-background/10 z-30 shadow-md">
          <nav className="px-5 py-6 space-y-2">
            {sidebarLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setMobileMenuOpen(false)}
                activeProps={{ className: "bg-[#2a2a2a] text-gold" }}
                activeOptions={{ exact: link.exact }}
                className="flex items-center gap-3 px-4 py-3 text-sm font-medium tracking-wide rounded-sm text-background/80 hover:bg-[#222222] hover:text-gold transition-all duration-200"
              >
                <link.icon className="h-4 w-4" />
                {link.label}
              </Link>
            ))}
            <div className="border-t border-background/10 pt-4 mt-4 space-y-2">
              <Link
                to="/"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-3 px-4 py-3 text-xs uppercase tracking-widest text-background/60 hover:text-background transition-colors"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to Shop
              </Link>
              <button
                onClick={() => {
                  signOut();
                  setMobileMenuOpen(false);
                }}
                className="w-full flex items-center gap-3 px-4 py-3 text-xs uppercase tracking-widest text-destructive hover:text-red-400 transition-colors text-left cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </div>
          </nav>
        </div>
      )}

      {/* ADMIN CONTENT CONTAINER */}
      <main className="flex-1 flex flex-col min-w-0">
        <header className="hidden md:flex h-16 bg-white border-b border-border px-8 items-center justify-end">
          <div className="flex items-center gap-3">
            <span className="text-xs uppercase tracking-widest bg-charcoal/5 text-charcoal px-3 py-1 font-medium">
              Administrator
            </span>
            <span className="text-sm font-medium text-charcoal">{user.email}</span>
          </div>
        </header>

        <div className="flex-1 p-6 md:p-8 overflow-y-auto">
          {/* Outlet is where nested routes (dashboard, products list, editing, etc) are mounted */}
          <Outlet />
        </div>
      </main>
    </div>
  );
}

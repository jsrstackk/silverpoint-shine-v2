import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { DollarSign, Inbox, Users, AlertTriangle, ArrowRight } from "lucide-react";
import { inr } from "@/lib/format";

export const Route = createFileRoute("/admin/")({
  component: AdminDashboard,
});

function AdminDashboard() {
  const [stats, setStats] = useState({
    revenue: 0,
    productCount: 0,
    customerCount: 0,
    lowStockCount: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadStats() {
      try {
        setLoading(true);

        if (localStorage.getItem("mock_admin") === "true") {
          setStats({
            revenue: 1254000,
            productCount: 12,
            customerCount: 48,
            lowStockCount: 2,
          });
          setLoading(false);
          return;
        }

        // 1. Get total products
        const { count: productCount, error: pError } = await supabase
          .from("products")
          .select("*", { count: "exact", head: true });
        
        if (pError) throw pError;

        // 2. Get low stock products count (stock <= 5)
        const { count: lowStockCount, error: lError } = await supabase
          .from("products")
          .select("*", { count: "exact", head: true })
          .lte("stock", 5);

        if (lError) throw lError;

        // 3. Get active customers count
        const { count: customerCount, error: cError } = await supabase
          .from("customers")
          .select("*", { count: "exact", head: true })
          .eq("is_active", true);

        if (cError) throw cError;

        // 4. Get total revenue (sum of order totals)
        const { data: orders, error: oError } = await supabase
          .from("orders")
          .select("total");

        if (oError) throw oError;

        const totalRevenue = (orders || []).reduce((sum, order) => sum + (order.total || 0), 0);

        setStats({
          revenue: totalRevenue,
          productCount: productCount || 0,
          customerCount: customerCount || 0,
          lowStockCount: lowStockCount || 0,
        });
      } catch (err) {
        console.error("Error loading admin stats:", err);
      } finally {
        setLoading(false);
      }
    }

    loadStats();
  }, []);

  const statCards = [
    {
      title: "Total Revenue",
      value: inr(stats.revenue),
      description: "Lifetime order totals",
      icon: DollarSign,
      color: "text-emerald-600 bg-emerald-500/10",
    },
    {
      title: "Products in Collection",
      value: stats.productCount,
      description: "Active styles in store",
      icon: Inbox,
      color: "text-blue-600 bg-blue-500/10",
      link: "/admin/products",
    },
    {
      title: "Active Customers",
      value: stats.customerCount,
      description: "Registered buyers",
      icon: Users,
      color: "text-indigo-600 bg-indigo-500/10",
    },
    {
      title: "Low Stock Items",
      value: stats.lowStockCount,
      description: "Quantity is 5 or under",
      icon: AlertTriangle,
      color: stats.lowStockCount > 0 ? "text-amber-600 bg-amber-500/10 animate-pulse" : "text-gray-600 bg-gray-500/10",
      link: "/admin/products",
    },
  ];

  if (loading) {
    return (
      <div className="space-y-8 animate-pulse">
        <div>
          <div className="h-8 bg-charcoal/10 rounded w-1/4 mb-2" />
          <div className="h-4 bg-charcoal/10 rounded w-1/3" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-32 bg-white border border-border p-6 rounded-sm" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">At a glance</p>
        <h1 className="font-serif text-3xl md:text-4xl text-charcoal mt-1">Dashboard</h1>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((card) => {
          const CardContent = (
            <div className="bg-white border border-border p-6 rounded-sm shadow-sm relative overflow-hidden group hover:border-gold transition-all duration-200 h-full flex flex-col justify-between">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs uppercase tracking-widest text-muted-foreground">{card.title}</p>
                  <p className="font-serif text-3xl text-charcoal mt-3">{card.value}</p>
                </div>
                <div className={`p-2.5 rounded-sm ${card.color}`}>
                  <card.icon className="h-5 w-5" />
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between">
                <span className="text-xs text-muted-foreground">{card.description}</span>
                {card.link && (
                  <span className="text-xs text-gold flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                    Manage <ArrowRight className="h-3 w-3" />
                  </span>
                )}
              </div>
            </div>
          );

          if (card.link) {
            return (
              <Link key={card.title} to={card.link}>
                {CardContent}
              </Link>
            );
          }

          return <div key={card.title}>{CardContent}</div>;
        })}
      </div>

      {/* QUICK LINKS SECTION */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white border border-border p-6 rounded-sm shadow-sm space-y-4">
          <h2 className="font-serif text-xl text-charcoal">Quick Actions</h2>
          <div className="grid grid-cols-2 gap-4">
            <Link
              to="/admin/products/new"
              className="flex flex-col justify-center items-center p-4 border border-dashed border-border hover:border-gold hover:bg-[#F8F5F0] rounded-sm text-center transition-all duration-200"
            >
              <span className="text-sm font-medium text-charcoal">Add Product</span>
              <span className="text-xs text-muted-foreground mt-1">Upload a new style</span>
            </Link>
            <Link
              to="/admin/products"
              className="flex flex-col justify-center items-center p-4 border border-dashed border-border hover:border-gold hover:bg-[#F8F5F0] rounded-sm text-center transition-all duration-200"
            >
              <span className="text-sm font-medium text-charcoal">Stock Levels</span>
              <span className="text-xs text-muted-foreground mt-1">Manage quantities</span>
            </Link>
          </div>
        </div>

        <div className="bg-white border border-border p-6 rounded-sm shadow-sm space-y-4 flex flex-col justify-between">
          <h2 className="font-serif text-xl text-charcoal">Store Operations</h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Welcome to the Silver Point store manager. Here you can inspect product inventory, toggle featured statuses, restock low stock warnings, edit descriptions, adjust pricing and oversee customer orders.
          </p>
          <div className="pt-2">
            <Link
              to="/"
              className="text-xs uppercase tracking-widest link-underline inline-flex items-center gap-2 text-charcoal font-medium"
            >
              View Live Storefront <ArrowRight className="h-4 w-4 text-gold" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

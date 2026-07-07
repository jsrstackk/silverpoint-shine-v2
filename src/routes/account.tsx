import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/lib/supabase";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { toast } from "sonner";
import { Loader2, Package, MapPin, Settings, LogOut, ChevronRight, CheckCircle2, Clock, Truck } from "lucide-react";
import { inr } from "@/lib/format";

export const Route = createFileRoute("/account")({
  component: AccountPage,
});

function AccountPage() {
  const { user, profile, loading: authLoading, signOut } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("orders");
  const [orders, setOrders] = useState<any[]>([]);
  const [addresses, setAddresses] = useState<any[]>([]);
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate({ to: "/login" });
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (user && profile) {
      fetchAccountData();
    }
  }, [user, profile]);

  const fetchAccountData = async () => {
    setLoadingData(true);
    try {
      // Fetch Orders
      const { data: ordersData, error: ordersError } = await supabase
        .from("orders")
        .select("*")
        .eq("customer_id", profile?.id)
        .order("created_at", { ascending: false });

      if (ordersError) throw ordersError;
      setOrders(ordersData || []);

      // Fetch Addresses
      const { data: addrData, error: addrError } = await supabase
        .from("addresses")
        .select("*")
        .eq("customer_id", profile?.id)
        .order("is_default", { ascending: false });

      if (addrError) throw addrError;
      setAddresses(addrData || []);

    } catch (err: any) {
      console.error(err);
      toast.error("Failed to load account data.");
    } finally {
      setLoadingData(false);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate({ to: "/login" });
  };

  if (authLoading || (loadingData && user)) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-charcoal" />
        </div>
      </div>
    );
  }

  if (!user || !profile) return null;

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "Pending":
      case "Processing":
        return <span className="inline-flex items-center gap-1 text-amber-600"><Clock className="w-3 h-3" /> Processing</span>;
      case "Shipped":
        return <span className="inline-flex items-center gap-1 text-blue-600"><Truck className="w-3 h-3" /> Shipped</span>;
      case "Delivered":
        return <span className="inline-flex items-center gap-1 text-emerald-600"><CheckCircle2 className="w-3 h-3" /> Delivered</span>;
      default:
        return <span className="text-gray-600">{status}</span>;
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      <section className="mx-auto max-w-6xl w-full px-5 md:px-10 py-14 flex-1">
        <div className="mb-10">
          <h1 className="font-serif text-4xl text-charcoal">My Account</h1>
          <p className="text-muted-foreground mt-2">Welcome back, {profile.full_name || "Guest"}</p>
        </div>

        <div className="flex flex-col md:flex-row gap-10">
          {/* Sidebar */}
          <div className="w-full md:w-64 space-y-2">
            <button
              onClick={() => setActiveTab("orders")}
              className={`w-full flex items-center gap-3 px-4 py-3 text-sm text-left transition-colors ${activeTab === "orders" ? "bg-charcoal text-background font-medium" : "hover:bg-secondary text-charcoal"}`}
            >
              <Package className="w-4 h-4" /> Order History
            </button>
            <button
              onClick={() => setActiveTab("addresses")}
              className={`w-full flex items-center gap-3 px-4 py-3 text-sm text-left transition-colors ${activeTab === "addresses" ? "bg-charcoal text-background font-medium" : "hover:bg-secondary text-charcoal"}`}
            >
              <MapPin className="w-4 h-4" /> Saved Addresses
            </button>
            <button
              onClick={() => setActiveTab("settings")}
              className={`w-full flex items-center gap-3 px-4 py-3 text-sm text-left transition-colors ${activeTab === "settings" ? "bg-charcoal text-background font-medium" : "hover:bg-secondary text-charcoal"}`}
            >
              <Settings className="w-4 h-4" /> Account Settings
            </button>
            <button
              onClick={handleSignOut}
              className="w-full flex items-center gap-3 px-4 py-3 text-sm text-left hover:bg-rose-50 text-rose-600 transition-colors mt-8"
            >
              <LogOut className="w-4 h-4" /> Sign Out
            </button>
          </div>

          {/* Main Content */}
          <div className="flex-1">
            {activeTab === "orders" && (
              <div className="animate-in fade-in duration-300">
                <h2 className="font-serif text-2xl text-charcoal mb-6 border-b border-border pb-4">Order History</h2>
                {orders.length === 0 ? (
                  <div className="text-center py-10 bg-secondary/30">
                    <Package className="w-10 h-10 mx-auto text-muted-foreground/50 mb-3" />
                    <p className="text-charcoal font-medium">No orders yet</p>
                    <Link to="/shop" className="text-xs uppercase tracking-widest underline mt-2 inline-block">Start Shopping</Link>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {orders.map(order => {
                      const date = new Date(order.created_at).toLocaleDateString("en-IN", {
                        year: "numeric", month: "long", day: "numeric"
                      });
                      return (
                        <div key={order.id} className="border border-border p-6 bg-white">
                          <div className="flex flex-col md:flex-row justify-between md:items-center gap-4 mb-6 pb-6 border-b border-border">
                            <div>
                              <p className="text-xs uppercase tracking-widest text-muted-foreground mb-1">Order Placed</p>
                              <p className="text-sm font-medium">{date}</p>
                            </div>
                            <div>
                              <p className="text-xs uppercase tracking-widest text-muted-foreground mb-1">Total</p>
                              <p className="text-sm font-medium font-serif">{inr(order.total)}</p>
                            </div>
                            <div>
                              <p className="text-xs uppercase tracking-widest text-muted-foreground mb-1">Status</p>
                              <p className="text-sm font-medium">{getStatusBadge(order.status || "Pending")}</p>
                            </div>
                            <div className="md:text-right">
                              <p className="text-xs uppercase tracking-widest text-muted-foreground mb-1">Order #</p>
                              <p className="text-sm font-medium">{order.id.slice(0, 8).toUpperCase()}</p>
                            </div>
                          </div>
                          
                          <div className="space-y-4">
                            {(order.items || []).map((item: any, idx: number) => (
                              <div key={idx} className="flex gap-4">
                                <div className="w-16 h-16 bg-secondary flex-shrink-0">
                                  {item.image && <img src={item.image} alt={item.name} className="w-full h-full object-cover" />}
                                </div>
                                <div>
                                  <Link to={`/shop/${item.slug}`} className="font-medium text-charcoal hover:underline">
                                    {item.name}
                                  </Link>
                                  <p className="text-xs text-muted-foreground mt-1">
                                    Qty: {item.quantity} {item.selectedSize && `| Size: ${item.selectedSize}`}
                                  </p>
                                  <p className="text-sm font-serif mt-1">{inr(item.price)}</p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {activeTab === "addresses" && (
              <div className="animate-in fade-in duration-300">
                <h2 className="font-serif text-2xl text-charcoal mb-6 border-b border-border pb-4">Saved Addresses</h2>
                <div className="grid md:grid-cols-2 gap-4">
                  {addresses.map(addr => (
                    <div key={addr.id} className="border border-border p-5 relative group">
                      {addr.is_default && <span className="absolute top-0 right-0 bg-gold/20 text-charcoal text-[10px] uppercase tracking-widest px-2 py-1">Default</span>}
                      <p className="font-medium text-charcoal mb-2 flex items-center gap-2">
                        {addr.full_name} 
                        {addr.label && <span className="text-[10px] uppercase tracking-widest bg-secondary px-1.5 py-0.5">{addr.label}</span>}
                      </p>
                      <div className="text-sm text-muted-foreground space-y-1">
                        <p>{addr.address_line1}</p>
                        {addr.address_line2 && <p>{addr.address_line2}</p>}
                        <p>{addr.city}, {addr.state} {addr.pincode}</p>
                        <p className="pt-2 text-charcoal">Ph: {addr.phone}</p>
                      </div>
                    </div>
                  ))}
                  
                  <Link to="/checkout" className="border border-dashed border-border p-5 flex flex-col items-center justify-center text-center text-muted-foreground hover:bg-secondary/30 transition-colors h-full min-h-[200px]">
                    <MapPin className="w-6 h-6 mb-2 text-charcoal/40" />
                    <p className="text-sm">Addresses are added during checkout</p>
                  </Link>
                </div>
              </div>
            )}

            {activeTab === "settings" && (
              <div className="animate-in fade-in duration-300">
                <h2 className="font-serif text-2xl text-charcoal mb-6 border-b border-border pb-4">Account Settings</h2>
                <div className="max-w-md space-y-4 text-sm">
                  <div>
                    <label className="block text-xs uppercase tracking-widest text-muted-foreground mb-1">Full Name</label>
                    <input type="text" readOnly value={profile.full_name || ""} className="w-full bg-secondary/50 border border-transparent p-3 text-muted-foreground" />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-widest text-muted-foreground mb-1">Email</label>
                    <input type="email" readOnly value={profile.email || ""} className="w-full bg-secondary/50 border border-transparent p-3 text-muted-foreground" />
                  </div>
                  <p className="text-xs text-muted-foreground pt-4">To update your details or password, please contact support.</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
}

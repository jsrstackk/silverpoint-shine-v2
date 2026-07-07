import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";
import { inr } from "@/lib/format";
import { Package, Search, ExternalLink, Mail, Phone, MapPin, Truck, CheckCircle2, Clock } from "lucide-react";

export const Route = createFileRoute("/admin/orders")({
  component: AdminOrdersPage,
});

function AdminOrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);

  async function fetchOrders() {
    try {
      setLoading(true);

      if (localStorage.getItem("mock_admin") === "true") {
        setOrders([
          {
            id: "ord_demo_1",
            created_at: new Date().toISOString(),
            customer_name: "Mock Customer",
            email: "customer@example.com",
            phone: "+91 98765 43210",
            total: 2450,
            status: "Processing",
            payment_method: "Razorpay",
            address: {
              line1: "123 Mock Street",
              city: "Srinagar",
              state: "Jammu & Kashmir",
              pincode: "190001"
            },
            items: [{ name: "Braided Cuff Bracelet", quantity: 1, price: 2450 }]
          }
        ]);
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("orders")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setOrders(data || []);
    } catch (err: any) {
      console.error(err);
      toast.error("Failed to load orders.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchOrders();
  }, []);

  const updateOrderStatus = async (orderId: string, newStatus: string) => {
    try {
      const { error } = await supabase
        .from("orders")
        .update({ status: newStatus })
        .eq("id", orderId);

      if (error) throw error;

      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
      );
      toast.success(`Order status updated to ${newStatus}`);
    } catch (err: any) {
      console.error(err);
      toast.error("Failed to update status.");
    }
  };

  const filteredOrders = orders.filter((order) => {
    // Search
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      if (
        !order.id.toLowerCase().includes(q) &&
        !order.customer_name.toLowerCase().includes(q) &&
        !order.email.toLowerCase().includes(q) &&
        !order.razorpay_order_id?.toLowerCase().includes(q)
      ) {
        return false;
      }
    }
    // Filter
    if (statusFilter !== "all" && order.status !== statusFilter) {
      return false;
    }
    return true;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "Pending":
      case "Processing":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm text-xs font-semibold bg-amber-100 text-amber-800">
            <Clock className="w-3 h-3" /> Processing
          </span>
        );
      case "Shipped":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm text-xs font-semibold bg-blue-100 text-blue-800">
            <Truck className="w-3 h-3" /> Shipped
          </span>
        );
      case "Delivered":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm text-xs font-semibold bg-emerald-100 text-emerald-800">
            <CheckCircle2 className="w-3 h-3" /> Delivered
          </span>
        );
      case "Cancelled":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm text-xs font-semibold bg-rose-100 text-rose-800">
            Cancelled
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm text-xs font-semibold bg-gray-100 text-gray-800">
            {status}
          </span>
        );
    }
  };

  if (loading && orders.length === 0) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-10 bg-charcoal/10 rounded w-48" />
        <div className="h-12 bg-charcoal/10 rounded w-full" />
        <div className="h-96 bg-white border border-border rounded-sm" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">Fulfillment</p>
          <h1 className="font-serif text-3xl text-charcoal mt-1">Orders</h1>
        </div>
      </div>

      <div className="bg-white border border-border p-4 flex flex-col md:flex-row gap-4 items-center shadow-sm">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by Order ID, Customer, or Email..."
            className="w-full pl-9 pr-4 py-2 bg-[#F8F5F0] border border-transparent focus:border-gold focus:bg-white text-base md:text-sm focus:outline-none transition-all placeholder:text-muted-foreground"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="bg-[#F8F5F0] border border-transparent focus:border-gold px-4 py-2 text-base md:text-sm focus:outline-none focus:bg-white w-full md:w-48"
        >
          <option value="all">All Statuses</option>
          <option value="Processing">Processing</option>
          <option value="Shipped">Shipped</option>
          <option value="Delivered">Delivered</option>
          <option value="Cancelled">Cancelled</option>
        </select>
      </div>

      <div className="bg-white border border-border shadow-sm">
        {filteredOrders.length === 0 ? (
          <div className="text-center py-20 text-muted-foreground space-y-4">
            <Package className="h-12 w-12 mx-auto text-charcoal/20" />
            <p className="font-serif text-xl text-charcoal">No orders found</p>
            <p className="text-sm">Try loosening your search filters.</p>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {filteredOrders.map((order) => {
              const isExpanded = expandedOrderId === order.id;
              const date = new Date(order.created_at).toLocaleDateString("en-IN", {
                year: "numeric",
                month: "short",
                day: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              });

              return (
                <div key={order.id} className="flex flex-col transition-colors">
                  {/* Order Summary Row (Clickable) */}
                  <div
                    onClick={() => setExpandedOrderId(isExpanded ? null : order.id)}
                    className={`flex flex-col md:flex-row md:items-center justify-between p-4 cursor-pointer hover:bg-[#F8F5F0]/50 transition-colors gap-4 ${
                      isExpanded ? "bg-[#F8F5F0]/30" : ""
                    }`}
                  >
                    <div className="flex-1 grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-8">
                      <div>
                        <p className="text-[10px] uppercase tracking-widest text-muted-foreground mb-1">Order ID</p>
                        <p className="font-mono text-sm text-charcoal font-medium">#{order.id.slice(0, 8)}</p>
                      </div>
                      <div>
                        <p className="text-[10px] uppercase tracking-widest text-muted-foreground mb-1">Date</p>
                        <p className="text-sm text-charcoal">{date}</p>
                      </div>
                      <div>
                        <p className="text-[10px] uppercase tracking-widest text-muted-foreground mb-1">Customer</p>
                        <p className="text-sm text-charcoal truncate">{order.customer_name}</p>
                      </div>
                      <div>
                        <p className="text-[10px] uppercase tracking-widest text-muted-foreground mb-1">Total</p>
                        <p className="text-sm font-serif text-charcoal font-medium">{inr(order.total)}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      {getStatusBadge(order.status || "Pending")}
                      <div className="text-gold">
                        <ExternalLink className={`h-4 w-4 transition-transform ${isExpanded ? "rotate-180" : ""}`} />
                      </div>
                    </div>
                  </div>

                  {/* Expanded Order Details */}
                  {isExpanded && (
                    <div className="p-6 bg-[#F8F5F0]/30 border-t border-border grid md:grid-cols-2 gap-8 animate-in slide-in-from-top-2 duration-200">
                      {/* Left Col: Customer & Items */}
                      <div className="space-y-6">
                        <div>
                          <h3 className="font-serif text-lg text-charcoal mb-4 flex items-center gap-2">
                            <MapPin className="h-4 w-4" /> Delivery Details
                          </h3>
                          <div className="bg-white p-4 border border-border text-sm space-y-2 rounded-sm shadow-sm">
                            <p className="font-medium text-charcoal">{order.customer_name}</p>
                            <p className="text-muted-foreground">
                              {order.address?.line1}<br />
                              {order.address?.line2 && <>{order.address.line2}<br /></>}
                              {order.address?.city}, {order.address?.state} {order.address?.pincode}
                            </p>
                            <div className="pt-2 mt-2 border-t border-border/50 flex flex-col gap-1 text-muted-foreground">
                              <span className="flex items-center gap-2"><Phone className="h-3 w-3" /> {order.phone}</span>
                              <span className="flex items-center gap-2"><Mail className="h-3 w-3" /> {order.email}</span>
                            </div>
                          </div>
                        </div>

                        <div>
                          <h3 className="font-serif text-lg text-charcoal mb-4 flex items-center gap-2">
                            <Package className="h-4 w-4" /> Ordered Items
                          </h3>
                          <div className="bg-white p-4 border border-border text-sm space-y-3 rounded-sm shadow-sm">
                            {(order.items || []).map((item: any, idx: number) => (
                              <div key={idx} className="flex justify-between items-start pb-3 mb-3 border-b border-border/50 last:border-0 last:pb-0 last:mb-0">
                                <div>
                                  <p className="font-medium text-charcoal">{item.name}</p>
                                  <p className="text-xs text-muted-foreground mt-0.5">
                                    Qty: {item.quantity} {item.selectedSize && `• Size: ${item.selectedSize}`}
                                  </p>
                                </div>
                                <p className="font-serif">{inr(item.price * item.quantity)}</p>
                              </div>
                            ))}
                            <div className="pt-2 flex justify-between font-serif text-charcoal">
                              <span>Shipping</span>
                              <span>{order.shipping === 0 ? "Free" : inr(order.shipping)}</span>
                            </div>
                            <div className="pt-2 flex justify-between font-serif text-lg text-charcoal font-medium border-t border-border">
                              <span>Total</span>
                              <span>{inr(order.total)}</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Right Col: Admin Actions */}
                      <div className="space-y-6">
                        <div>
                          <h3 className="font-serif text-lg text-charcoal mb-4">Payment Info</h3>
                          <div className="bg-white p-4 border border-border text-sm rounded-sm shadow-sm space-y-2">
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Method</span>
                              <span className="font-medium uppercase text-xs">{order.payment_method || "Razorpay"}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Gateway ID</span>
                              <span className="font-mono text-xs">{order.razorpay_payment_id || "N/A"}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Order Ref</span>
                              <span className="font-mono text-xs">{order.razorpay_order_id || "N/A"}</span>
                            </div>
                          </div>
                        </div>

                        <div>
                          <h3 className="font-serif text-lg text-charcoal mb-4">Update Status</h3>
                          <div className="bg-white p-4 border border-border text-sm rounded-sm shadow-sm space-y-4">
                            <select
                              value={order.status || "Processing"}
                              onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                              className="w-full bg-[#F8F5F0] border border-transparent focus:border-gold px-4 py-3 text-base md:text-sm focus:outline-none focus:bg-white"
                            >
                              <option value="Processing">Processing</option>
                              <option value="Shipped">Shipped</option>
                              <option value="Delivered">Delivered</option>
                              <option value="Cancelled">Cancelled</option>
                            </select>
                            
                            <p className="text-xs text-muted-foreground">
                              Changing status to "Shipped" or "Delivered" does not automatically send an email yet.
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

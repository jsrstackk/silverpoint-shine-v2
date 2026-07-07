import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { supabase } from "@/lib/supabase";
import { CheckCircle2, Loader2, Package, ShoppingBag } from "lucide-react";

export const Route = createFileRoute("/order-confirmation")({
  component: OrderConfirmationPage,
});

function OrderConfirmationPage() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const search: any = Route.useSearch();
  const orderId = search?.orderId;

  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate({ to: "/" });
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (orderId && user) {
      fetchOrder();
    } else if (!orderId) {
      setLoading(false);
    }
  }, [orderId, user]);

  const fetchOrder = async () => {
    try {
      const { data, error } = await supabase
        .from("orders")
        .select("*")
        .eq("id", orderId)
        .single();
        
      if (error) throw error;
      setOrder(data);
    } catch (err) {
      console.error("Failed to fetch order:", err);
    } finally {
      setLoading(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-charcoal" />
        </div>
      </div>
    );
  }

  if (!orderId || !order) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center p-5 text-center">
          <h1 className="font-serif text-3xl text-charcoal mb-4">Order Not Found</h1>
          <p className="text-muted-foreground mb-8">We couldn't find the order details you're looking for.</p>
          <Link to="/" className="bg-charcoal text-background px-8 py-4 text-xs uppercase tracking-widest hover:bg-gold hover:text-charcoal transition-colors">
            Return Home
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      <section className="mx-auto max-w-3xl w-full px-5 md:px-10 py-20 flex-1">
        <div className="bg-secondary/20 border border-border p-8 md:p-12 text-center rounded-md">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100 text-green-600 mb-6">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          
          <h1 className="font-serif text-4xl text-charcoal mb-2">Order Confirmed</h1>
          <p className="text-muted-foreground mb-8">Thank you for your purchase, {order.customer_name}.</p>
          
          <div className="grid sm:grid-cols-2 gap-4 text-left bg-background p-6 rounded border border-border mb-8 text-sm">
            <div>
              <p className="text-xs uppercase tracking-widest text-muted-foreground mb-1">Order Number</p>
              <p className="font-medium text-charcoal">{order.id.split('-')[0].toUpperCase()}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-widest text-muted-foreground mb-1">Payment ID</p>
              <p className="font-medium text-charcoal">{order.razorpay_payment_id}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-widest text-muted-foreground mb-1">Total</p>
              <p className="font-medium text-charcoal">₹{order.total}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-widest text-muted-foreground mb-1">Status</p>
              <p className="font-medium text-charcoal">{order.status}</p>
            </div>
          </div>
          
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link to="/shop" className="inline-flex items-center justify-center gap-2 bg-charcoal text-background px-8 py-4 text-xs uppercase tracking-widest hover:bg-gold hover:text-charcoal transition-colors">
              <ShoppingBag className="w-4 h-4" />
              Continue Shopping
            </Link>
            {/* If we had an orders page:
            <Link to="/account/orders" className="inline-flex items-center justify-center gap-2 border border-charcoal text-charcoal px-8 py-4 text-xs uppercase tracking-widest hover:bg-secondary transition-colors">
              <Package className="w-4 h-4" />
              Track Order
            </Link>
            */}
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
}

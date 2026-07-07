import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useCart } from "@/lib/cart";
import { inr } from "@/lib/format";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { useRazorpay } from "@/hooks/useRazorpay";
import { createRazorpayOrder, verifyAndSaveOrder } from "@/lib/razorpay.server";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";
import { Loader2, Plus, ShieldCheck } from "lucide-react";

export const Route = createFileRoute("/checkout")({
  component: CheckoutPage,
});

type Address = {
  id: string;
  label: string;
  full_name: string;
  phone: string;
  address_line1: string;
  address_line2: string;
  city: string;
  state: string;
  pincode: string;
};

function CheckoutPage() {
  const { user, profile, loading: authLoading } = useAuth();
  const { items, subtotal, clear } = useCart();
  const navigate = useNavigate();
  const { isLoaded, openPayment } = useRazorpay();

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);
  const [isAddingNewAddress, setIsAddingNewAddress] = useState(false);
  const [loadingAddresses, setLoadingAddresses] = useState(true);
  const [processing, setProcessing] = useState(false);

  // New address form state
  const [newAddress, setNewAddress] = useState({
    label: "Home",
    full_name: "",
    phone: "",
    address_line1: "",
    address_line2: "",
    city: "",
    state: "",
    pincode: "",
  });

  const shipping = subtotal === 0 ? 0 : subtotal >= 999 ? 0 : 99;
  const total = subtotal + shipping;

  useEffect(() => {
    if (!authLoading && !user) {
      toast.error("Please login to proceed to checkout");
      navigate({ to: "/login", search: { redirect: "/checkout" } as any });
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (user && profile) {
      fetchAddresses();
      // Pre-fill some new address defaults
      setNewAddress(prev => ({
        ...prev,
        full_name: profile.full_name || "",
        phone: profile.phone || "",
      }));
    }
  }, [user, profile]);

  const fetchAddresses = async () => {
    setLoadingAddresses(true);
    try {
      const { data, error } = await supabase
        .from("addresses")
        .select("*")
        .eq("customer_id", profile?.id)
        .order("is_default", { ascending: false });

      if (error) throw error;
      setAddresses(data || []);
      if (data && data.length > 0) {
        setSelectedAddressId(data[0].id);
        setIsAddingNewAddress(false);
      } else {
        setIsAddingNewAddress(true);
      }
    } catch (err) {
      console.error("Failed to fetch addresses:", err);
      toast.error("Could not load addresses");
    } finally {
      setLoadingAddresses(false);
    }
  };

  const handleSaveNewAddress = async () => {
    if (!newAddress.full_name || !newAddress.phone || !newAddress.address_line1 || !newAddress.city || !newAddress.state || !newAddress.pincode) {
      toast.error("Please fill in all required fields");
      return null;
    }
    
    try {
      const { data, error } = await supabase
        .from("addresses")
        .insert({
          customer_id: profile?.id,
          ...newAddress,
          is_default: addresses.length === 0
        })
        .select()
        .single();
        
      if (error) throw error;
      
      setAddresses(prev => [data, ...prev]);
      setSelectedAddressId(data.id);
      setIsAddingNewAddress(false);
      toast.success("Address saved successfully");
      return data;
    } catch (err) {
      console.error("Failed to save address:", err);
      toast.error("Could not save address");
      return null;
    }
  };

  const handlePayment = async () => {
    if (items.length === 0) {
      toast.error("Your cart is empty");
      return;
    }
    
    let activeAddress = addresses.find(a => a.id === selectedAddressId);
    
    if (isAddingNewAddress) {
      activeAddress = await handleSaveNewAddress();
      if (!activeAddress) return; // Validation failed
    }
    
    if (!activeAddress) {
      toast.error("Please select or add an address");
      return;
    }

    setProcessing(true);
    try {
      // 1. Create Order on Server
      const receiptId = `SP-${Date.now()}`;
      const { orderId } = await createRazorpayOrder({ data: { amountInPaise: total * 100, receiptId } });

      // 2. Open Razorpay Checkout Modal
      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: total * 100,
        currency: "INR",
        name: "Silver Point",
        description: "Handcrafted Silver Jewellery",
        order_id: orderId,
        prefill: {
          name: activeAddress.full_name,
          email: profile?.email || user?.email,
          contact: activeAddress.phone,
        },
        theme: {
          color: "#1a1a1a",
        },
        handler: async function (response: any) {
          try {
            // 3. Verify Payment on Server and Save Order
            const result = await verifyAndSaveOrder({
              data: {
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                orderDetails: {
                  customer_id: profile?.id!,
                  customer_name: activeAddress!.full_name,
                  email: profile?.email || user?.email!,
                  phone: activeAddress!.phone,
                  address: activeAddress,
                  items: items,
                  subtotal,
                  shipping,
                  total,
                  payment_method: "razorpay" // Simplified for now, real method requires webhook
                }
              }
            });

            if (result.success) {
              clear();
              toast.success("Payment Successful!");
              navigate({ to: `/order-confirmation`, search: { orderId: result.orderId } as any });
            }
          } catch (err: any) {
            console.error("Verification error:", err);
            toast.error(err.message || "Payment verification failed");
            setProcessing(false);
          }
        },
        onPaymentFailed: function (error: any) {
          toast.error(`Payment Failed: ${error.description}`);
          setProcessing(false);
        }
      };

      openPayment(options);
      
    } catch (err: any) {
      console.error("Checkout error:", err);
      toast.error(err.message || "Failed to initiate payment");
      setProcessing(false);
    }
  };

  if (authLoading || loadingAddresses) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-charcoal" />
        </div>
      </div>
    );
  }

  if (!user) return null; // Let useEffect handle redirect

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      <section className="mx-auto max-w-6xl w-full px-5 md:px-10 py-14 flex-1">
        <h1 className="font-serif text-4xl text-charcoal mb-10">Checkout</h1>

        <div className="grid md:grid-cols-[1fr_400px] gap-10">
          <div className="space-y-10">
            {/* Contact Info */}
            <div>
              <h2 className="font-serif text-2xl text-charcoal border-b border-border pb-3 mb-5">Contact Information</h2>
              <div className="bg-secondary/40 p-5 rounded-md text-sm">
                <p><span className="font-medium">Name:</span> {profile?.full_name}</p>
                <p><span className="font-medium">Email:</span> {profile?.email}</p>
              </div>
            </div>

            {/* Shipping Address */}
            <div>
              <h2 className="font-serif text-2xl text-charcoal border-b border-border pb-3 mb-5 flex justify-between items-end">
                <span>Shipping Address</span>
                {!isAddingNewAddress && (
                  <button onClick={() => setIsAddingNewAddress(true)} className="text-xs uppercase tracking-widest text-muted-foreground hover:text-charcoal flex items-center gap-1">
                    <Plus className="w-3 h-3" /> New Address
                  </button>
                )}
              </h2>

              {!isAddingNewAddress && addresses.length > 0 ? (
                <div className="grid gap-4">
                  {addresses.map(addr => (
                    <div 
                      key={addr.id} 
                      onClick={() => setSelectedAddressId(addr.id)}
                      className={`p-5 cursor-pointer border transition-colors ${selectedAddressId === addr.id ? 'border-charcoal bg-secondary/20' : 'border-border hover:border-charcoal/40'}`}
                    >
                      <div className="flex justify-between items-start mb-2">
                        <span className="font-medium text-charcoal">{addr.full_name}</span>
                        {addr.label && <span className="text-xs uppercase tracking-widest bg-secondary px-2 py-1 rounded-sm">{addr.label}</span>}
                      </div>
                      <p className="text-sm text-muted-foreground">{addr.address_line1}</p>
                      {addr.address_line2 && <p className="text-sm text-muted-foreground">{addr.address_line2}</p>}
                      <p className="text-sm text-muted-foreground">{addr.city}, {addr.state} {addr.pincode}</p>
                      <p className="text-sm text-muted-foreground mt-2">Ph: {addr.phone}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <label className="block text-xs uppercase tracking-widest text-muted-foreground mb-1">Full Name *</label>
                    <input type="text" className="w-full bg-transparent border border-border p-3 outline-none focus:border-charcoal" value={newAddress.full_name} onChange={e => setNewAddress({...newAddress, full_name: e.target.value})} />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-xs uppercase tracking-widest text-muted-foreground mb-1">Phone *</label>
                    <input type="tel" className="w-full bg-transparent border border-border p-3 outline-none focus:border-charcoal" value={newAddress.phone} onChange={e => setNewAddress({...newAddress, phone: e.target.value})} />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-xs uppercase tracking-widest text-muted-foreground mb-1">Address Line 1 *</label>
                    <input type="text" className="w-full bg-transparent border border-border p-3 outline-none focus:border-charcoal" value={newAddress.address_line1} onChange={e => setNewAddress({...newAddress, address_line1: e.target.value})} />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-xs uppercase tracking-widest text-muted-foreground mb-1">Address Line 2</label>
                    <input type="text" className="w-full bg-transparent border border-border p-3 outline-none focus:border-charcoal" value={newAddress.address_line2} onChange={e => setNewAddress({...newAddress, address_line2: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-widest text-muted-foreground mb-1">City *</label>
                    <input type="text" className="w-full bg-transparent border border-border p-3 outline-none focus:border-charcoal" value={newAddress.city} onChange={e => setNewAddress({...newAddress, city: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-widest text-muted-foreground mb-1">State *</label>
                    <input type="text" className="w-full bg-transparent border border-border p-3 outline-none focus:border-charcoal" value={newAddress.state} onChange={e => setNewAddress({...newAddress, state: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-widest text-muted-foreground mb-1">Pincode *</label>
                    <input type="text" className="w-full bg-transparent border border-border p-3 outline-none focus:border-charcoal" value={newAddress.pincode} onChange={e => setNewAddress({...newAddress, pincode: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-widest text-muted-foreground mb-1">Label (e.g. Home)</label>
                    <input type="text" className="w-full bg-transparent border border-border p-3 outline-none focus:border-charcoal" value={newAddress.label} onChange={e => setNewAddress({...newAddress, label: e.target.value})} />
                  </div>
                  
                  {addresses.length > 0 && (
                    <div className="col-span-2 mt-2">
                      <button onClick={() => setIsAddingNewAddress(false)} className="text-xs uppercase tracking-widest text-muted-foreground hover:text-charcoal">
                        Cancel & Use Saved Address
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Order Summary Sidebar */}
          <div>
            <div className="bg-secondary/40 p-8 h-max sticky top-24">
              <h2 className="font-serif text-2xl text-charcoal border-b border-border pb-3 mb-6">Order Summary</h2>
              
              <ul className="space-y-4 mb-6">
                {items.map(it => (
                  <li key={`${it.productId}-${it.size}`} className="flex gap-4">
                    <img src={it.image} alt={it.name} className="w-16 h-16 object-cover bg-secondary" />
                    <div className="flex-1 text-sm">
                      <p className="font-medium text-charcoal line-clamp-1">{it.name}</p>
                      <p className="text-muted-foreground text-xs mt-1">Qty: {it.qty} | Size: {it.size}</p>
                      <p className="text-charcoal mt-1">{inr(it.price * it.qty)}</p>
                    </div>
                  </li>
                ))}
              </ul>
              
              <dl className="space-y-3 text-sm border-t border-border pt-6">
                <div className="flex justify-between"><dt>Subtotal</dt><dd>{inr(subtotal)}</dd></div>
                <div className="flex justify-between"><dt>Shipping</dt><dd>{shipping === 0 ? "Free" : inr(shipping)}</dd></div>
                <div className="flex justify-between pt-3 border-t border-charcoal/20 font-serif text-xl text-charcoal">
                  <dt>Total</dt><dd>{inr(total)}</dd>
                </div>
              </dl>
              
              <button
                onClick={handlePayment}
                disabled={processing || !isLoaded || items.length === 0}
                className="mt-8 w-full bg-charcoal text-background px-8 py-4 text-xs uppercase tracking-widest hover:bg-gold hover:text-charcoal transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-2"
              >
                {processing ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4 h-4" />}
                {processing ? "Processing..." : `Pay ${inr(total)}`}
              </button>
              
              <p className="text-center text-xs text-muted-foreground mt-4">
                Secured by Razorpay. UPI, Cards & Wallets accepted.
              </p>
            </div>
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
}

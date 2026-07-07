import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/hooks/use-auth";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { ProductCard } from "@/components/site/ProductCard";
import { Heart, Loader2 } from "lucide-react";
import { mapDbProduct } from "@/lib/products";
import { toast } from "sonner";

export const Route = createFileRoute("/wishlist")({
  component: WishlistPage,
});

function WishlistPage() {
  const { user, profile, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [wishlistProducts, setWishlistProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      toast.error("Please login to view your wishlist");
      navigate({ to: "/login", search: { redirect: "/wishlist" } as any });
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (user && profile) {
      fetchWishlist();
    }
  }, [user, profile]);

  const fetchWishlist = async () => {
    setLoading(true);
    try {
      // Fetch wishlist entries joined with products
      const { data, error } = await supabase
        .from("wishlist")
        .select(`
          product_id,
          products (*)
        `)
        .eq("customer_id", profile?.id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      
      const products = data
        .map((item: any) => item.products)
        .filter(Boolean)
        .map(mapDbProduct);
        
      setWishlistProducts(products);
    } catch (err: any) {
      console.error(err);
      toast.error("Failed to load wishlist.");
    } finally {
      setLoading(false);
    }
  };

  if (authLoading || (loading && user)) {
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

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      <section className="mx-auto max-w-7xl w-full px-5 md:px-10 py-14 flex-1">
        <div className="mb-10 flex items-end justify-between">
          <div>
            <h1 className="font-serif text-4xl text-charcoal">Your Wishlist</h1>
            <p className="text-muted-foreground mt-2">{wishlistProducts.length} items saved</p>
          </div>
        </div>

        {wishlistProducts.length === 0 ? (
          <div className="text-center py-20 bg-secondary/30 rounded-md">
            <Heart className="w-12 h-12 mx-auto text-muted-foreground/30 mb-4" />
            <h2 className="font-serif text-2xl text-charcoal mb-2">Your wishlist is empty</h2>
            <p className="text-muted-foreground mb-6">Save your favorite pieces here to review later.</p>
            <Link to="/shop" className="inline-block bg-charcoal text-background px-8 py-4 text-xs uppercase tracking-widest hover:bg-gold hover:text-charcoal transition-colors">
              Explore Collection
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-12">
            {wishlistProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>
      <Footer />
    </div>
  );
}

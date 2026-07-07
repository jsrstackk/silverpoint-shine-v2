import { createFileRoute, Link } from "@tanstack/react-router";
import { Minus, Plus, X, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { useCart } from "@/lib/cart";
import { inr } from "@/lib/format";

export const Route = createFileRoute("/cart")({
  head: () => ({
    meta: [
      { title: "Your Bag | Silver Point — Srinagar" },
      { name: "description", content: "Review pieces in your Silver Point bag before checkout." },
    ],
  }),
  component: CartPage,
});

function CartPage() {
  const { items, setQty, remove, subtotal } = useCart();
  const shipping = subtotal === 0 ? 0 : subtotal >= 999 ? 0 : 99;
  const total = subtotal + shipping;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      <section className="mx-auto max-w-6xl w-full px-5 md:px-10 py-14 flex-1">
        <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">Your Selection</p>
        <h1 className="font-serif text-5xl md:text-6xl mt-2 text-charcoal">The Bag</h1>

        {items.length === 0 ? (
          <div className="mt-20 text-center">
            <ShoppingBag className="h-10 w-10 text-muted-foreground mx-auto" />
            <p className="mt-4 font-serif text-2xl text-charcoal">Your bag is empty.</p>
            <p className="mt-2 text-muted-foreground text-sm">Start with a piece from the collection.</p>
            <Link to="/shop" className="mt-8 inline-block bg-charcoal text-background px-8 py-4 text-xs uppercase tracking-widest hover:bg-gold hover:text-charcoal transition-colors">
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="mt-10 grid md:grid-cols-[1fr_360px] gap-14">
            <ul className="divide-y divide-border border-y border-border">
              {items.map((it) => (
                <li key={`${it.productId}-${it.size}`} className="py-6 flex gap-5">
                  <Link to="/shop/$slug" params={{ slug: it.slug }} className="w-24 h-24 shrink-0 bg-secondary overflow-hidden">
                    <img src={it.image} alt={it.name} className="h-full w-full object-cover" />
                  </Link>
                  <div className="flex-1">
                    <div className="flex justify-between gap-3">
                      <div>
                        <Link to="/shop/$slug" params={{ slug: it.slug }} className="font-serif text-lg text-charcoal link-underline">{it.name}</Link>
                        <p className="text-xs uppercase tracking-widest text-muted-foreground mt-1">Size · {it.size}</p>
                      </div>
                      <p className="font-serif text-lg text-charcoal">{inr(it.price * it.qty)}</p>
                    </div>
                    <div className="mt-4 flex items-center justify-between">
                      <div className="inline-flex items-center border border-border">
                        <button onClick={() => setQty(it.productId, it.size, it.qty - 1)} className="px-2 py-1 hover:bg-secondary" aria-label="Decrease"><Minus className="h-3.5 w-3.5" /></button>
                        <span className="w-8 text-center text-sm">{it.qty}</span>
                        <button onClick={() => setQty(it.productId, it.size, it.qty + 1)} className="px-2 py-1 hover:bg-secondary" aria-label="Increase"><Plus className="h-3.5 w-3.5" /></button>
                      </div>
                      <button
                        onClick={() => { remove(it.productId, it.size); toast("Removed from bag"); }}
                        className="inline-flex items-center gap-1 text-xs uppercase tracking-widest text-muted-foreground hover:text-charcoal transition-colors"
                      >
                        <X className="h-3.5 w-3.5" /> Remove
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <aside className="bg-secondary/40 p-8 h-max">
              <h2 className="font-serif text-2xl text-charcoal">Summary</h2>
              <dl className="mt-6 space-y-3 text-sm">
                <div className="flex justify-between"><dt>Subtotal</dt><dd>{inr(subtotal)}</dd></div>
                <div className="flex justify-between">
                  <dt>Shipping</dt>
                  <dd>{shipping === 0 ? "Free" : inr(shipping)}</dd>
                </div>
                {subtotal > 0 && subtotal < 999 && (
                  <p className="text-xs text-muted-foreground pt-1">Add {inr(999 - subtotal)} more for free shipping.</p>
                )}
                <div className="flex justify-between pt-3 border-t border-charcoal/20 font-serif text-xl text-charcoal">
                  <dt>Total</dt><dd>{inr(total)}</dd>
                </div>
              </dl>
              <button
                onClick={() => toast("Checkout is coming soon.", { description: "We'll enable Stripe payments in the next step." })}
                className="mt-8 w-full bg-charcoal text-background px-8 py-4 text-xs uppercase tracking-widest hover:bg-gold hover:text-charcoal transition-colors"
              >
                Proceed to Checkout
              </button>
              <Link to="/shop" className="mt-4 block text-center text-xs uppercase tracking-widest text-muted-foreground hover:text-charcoal transition-colors">
                Continue Shopping
              </Link>
            </aside>
          </div>
        )}
      </section>
      <Footer />
    </div>
  );
}
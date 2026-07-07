import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Heart, ShoppingBag, Menu, X, User } from "lucide-react";
import { useCart } from "@/lib/cart";

const links = [
  { to: "/", label: "Home" },
  { to: "/shop", label: "Shop" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
] as const;

export function Navbar({ transparentOnTop = false }: { transparentOnTop?: boolean }) {
  const { count } = useCart();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!transparentOnTop) return;
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [transparentOnTop]);

  const solid = !transparentOnTop || scrolled;

  return (
    <>
      {/* Live Metal Rate Ticker */}
      <div className="bg-charcoal/90 text-background/80 text-[10px] uppercase tracking-widest overflow-hidden h-8 flex items-center">
        <div className="animate-ticker flex whitespace-nowrap gap-16 px-4">
          {[
            "🪙 Gold 24K · ₹7,400/g",
            "💿 Silver 999 · ₹95.50/g",
            "🪙 Gold 22K · ₹6,783/g",
            "💍 925 Sterling Silver · ₹87.80/g",
            "Free shipping on orders above ₹999",
            "Hallmarked & certified jewellery",
            "🪙 Gold 24K · ₹7,400/g",
            "💿 Silver 999 · ₹95.50/g",
            "🪙 Gold 22K · ₹6,783/g",
            "💍 925 Sterling Silver · ₹87.80/g",
            "Free shipping on orders above ₹999",
            "Hallmarked & certified jewellery",
          ].map((t, i) => (
            <span key={i} className="shrink-0">{t}</span>
          ))}
        </div>
      </div>
      <header
        className={`sticky top-0 left-0 right-0 z-50 transition-colors duration-300 ${
          solid ? "bg-charcoal text-background shadow-md" : "bg-transparent text-background"
        }`}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 md:px-10">
          <Link to="/" className="font-serif text-xl tracking-[0.3em] uppercase">
            Silver Point
          </Link>
          <nav className="hidden md:flex items-center gap-10 text-sm">
            {links.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                activeProps={{ className: "text-gold" }}
                activeOptions={{ exact: l.to === "/" }}
                className="link-underline uppercase tracking-widest transition-colors hover:text-gold"
              >
                {l.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-4">
            <Link to="/account" aria-label="Account" className="hidden md:inline-flex hover:text-gold transition-colors">
              <User className="h-5 w-5" />
            </Link>
            <button aria-label="Wishlist" className="hidden md:inline-flex hover:text-gold transition-colors">
              <Heart className="h-5 w-5" />
            </button>
            <Link to="/cart" aria-label="Cart" className="relative hover:text-gold transition-colors">
              <ShoppingBag className="h-5 w-5" />
              {count > 0 && (
                <span className="absolute -top-2 -right-2 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-gold px-1 text-[10px] font-semibold text-charcoal">
                  {count}
                </span>
              )}
            </Link>
            <button
              className="md:hidden p-2 -mr-2"
              aria-label="Open menu"
              onClick={() => setOpen(true)}
            >
              <Menu className="h-6 w-6" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Full-screen Menu */}
      {open && (
        <div className="fixed inset-0 z-[60] bg-charcoal text-background md:hidden flex flex-col">
          <div className="flex h-16 items-center justify-between px-5 border-b border-background/10">
            <span className="font-serif text-xl tracking-[0.3em] uppercase">Silver Point</span>
            <button onClick={() => setOpen(false)} aria-label="Close menu" className="p-2">
              <X className="h-6 w-6" />
            </button>
          </div>
          <nav className="flex flex-col flex-1 justify-center items-center gap-8">
            {links.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                onClick={() => setOpen(false)}
                className="font-serif text-3xl hover:text-gold transition-colors"
              >
                {l.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center justify-center gap-8 pb-12 border-t border-background/10 pt-8">
            <Link to="/account" onClick={() => setOpen(false)} className="flex items-center gap-2 text-sm uppercase tracking-widest hover:text-gold transition-colors">
              <User className="h-5 w-5" /> Account
            </Link>
            <Link to="/cart" onClick={() => setOpen(false)} className="flex items-center gap-2 text-sm uppercase tracking-widest hover:text-gold transition-colors">
              <ShoppingBag className="h-5 w-5" /> Cart {count > 0 && `(${count})`}
            </Link>
          </div>
        </div>
      )}
    </>
  );
}
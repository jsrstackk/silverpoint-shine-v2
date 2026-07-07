import { Link } from "@tanstack/react-router";
import { Instagram, Mail, Phone, MapPin } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-charcoal text-background/90">
      <div className="mx-auto max-w-7xl px-5 md:px-10 py-16 grid gap-12 md:grid-cols-4">
        <div>
          <div className="font-serif text-xl tracking-[0.3em] uppercase text-background">Silver Point</div>
          <p className="mt-4 text-sm text-background/70 max-w-xs italic font-serif">
            Crafted in Silver. Worn Forever.
          </p>
          <a
            href="https://instagram.com/silverpoint"
            target="_blank"
            rel="noreferrer"
            className="mt-6 inline-flex items-center gap-2 text-sm text-background/80 hover:text-gold transition-colors"
          >
            <Instagram className="h-4 w-4" /> @silverpoint
          </a>
        </div>

        <div>
          <h4 className="text-xs uppercase tracking-widest text-background mb-4">Quick Links</h4>
          <ul className="space-y-2 text-sm text-background/70">
            <li><Link to="/shop" className="hover:text-gold">Shop</Link></li>
            <li><Link to="/about" className="hover:text-gold">Our Story</Link></li>
            <li><Link to="/contact" className="hover:text-gold">Contact</Link></li>
            <li><Link to="/cart" className="hover:text-gold">Cart</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs uppercase tracking-widest text-background mb-4">Categories</h4>
          <ul className="space-y-2 text-sm text-background/70">
            <li><Link to="/shop" search={{ category: "Rings" }} className="hover:text-gold">Rings</Link></li>
            <li><Link to="/shop" search={{ category: "Necklaces" }} className="hover:text-gold">Necklaces</Link></li>
            <li><Link to="/shop" search={{ category: "Bracelets" }} className="hover:text-gold">Bracelets</Link></li>
            <li><Link to="/shop" search={{ category: "Earrings" }} className="hover:text-gold">Earrings</Link></li>
            <li><Link to="/shop" search={{ category: "Pendants" }} className="hover:text-gold">Pendants</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs uppercase tracking-widest text-background mb-4">Find Us</h4>
          <ul className="space-y-3 text-sm text-background/70">
            <li className="flex gap-2"><MapPin className="h-4 w-4 mt-0.5 shrink-0 text-gold" /><span>Hari Singh High Street<br />Srinagar, Jammu &amp; Kashmir</span></li>
            <li className="flex gap-2"><Phone className="h-4 w-4 mt-0.5 shrink-0 text-gold" /><a href="tel:9541111242" className="hover:text-gold">9541111242</a></li>
            <li className="flex gap-2"><Mail className="h-4 w-4 mt-0.5 shrink-0 text-gold" /><a href="mailto:contact@silverpoint.in" className="hover:text-gold">contact@silverpoint.in</a></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-background/10">
        <div className="mx-auto max-w-7xl px-5 md:px-10 py-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-xs text-background/60">© 2025 Silver Point. All rights reserved.</p>
          <form
            onSubmit={(e) => e.preventDefault()}
            className="flex items-center gap-0 border-b border-background/30 focus-within:border-gold transition-colors"
          >
            <input
              type="email"
              required
              placeholder="Your email"
              className="bg-transparent px-1 py-2 text-sm placeholder:text-background/50 focus:outline-none min-w-[220px]"
            />
            <button className="text-xs uppercase tracking-widest px-3 py-2 text-gold hover:text-background transition-colors">
              Join
            </button>
          </form>
        </div>
      </div>
    </footer>
  );
}
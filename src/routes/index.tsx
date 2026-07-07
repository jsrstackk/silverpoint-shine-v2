import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, MapPin, Phone, Clock } from "lucide-react";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { ProductCard } from "@/components/site/ProductCard";
import { CATEGORIES, PRODUCTS } from "@/lib/products";
import heroImg from "@/assets/hero-jewellery.jpg";
import storyImg from "@/assets/brand-story.jpg";
import { toast } from "sonner";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Silver Point — Handcrafted Silver Jewellery | Srinagar" },
      { name: "description", content: "Silver Point — a family-run silver jewellery atelier on Hari Singh High Street, Srinagar. Crafted in Silver. Worn Forever." },
      { property: "og:title", content: "Silver Point — Handcrafted Silver Jewellery" },
      { property: "og:description", content: "Crafted in Silver. Worn Forever. Handcrafted 925 Sterling & 999 Fine Silver, made in Srinagar." },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  const bestsellers = PRODUCTS.filter((p) => p.featured).slice(0, 4);

  return (
    <div className="min-h-screen bg-background">
      <Navbar transparentOnTop />

      {/* HERO */}
      <section className="relative min-h-screen bg-charcoal text-background overflow-hidden">
        <div className="absolute inset-0 grid md:grid-cols-2">
          <div className="hidden md:block" />
          <div className="relative">
            <img
              src={heroImg}
              alt="Silver Point handcrafted silver jewellery"
              width={1600}
              height={1200}
              className="absolute inset-0 h-full w-full object-cover opacity-90"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-charcoal via-charcoal/50 to-transparent md:from-charcoal md:via-charcoal/20 md:to-transparent" />
          </div>
        </div>
        <div className="relative mx-auto max-w-7xl px-5 md:px-10 min-h-screen flex items-center pt-24 pb-16">
          <div className="max-w-xl animate-in fade-in slide-in-from-bottom-4 duration-1000">
            <p className="text-xs uppercase tracking-[0.4em] text-gold mb-6">Silver Point · Srinagar</p>
            <h1 className="font-serif text-5xl md:text-7xl leading-[1.05] text-background">
              Crafted in Silver.<br />Worn Forever.
            </h1>
            <p className="mt-6 text-base text-background/70 max-w-md leading-relaxed">
              A family-run atelier on Hari Singh High Street. Handcrafted 925 Sterling and 999 Fine Silver pieces, rooted in Kashmir&rsquo;s artisan heritage.
            </p>
            <div className="mt-10 flex flex-wrap gap-4">
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 bg-background text-charcoal px-8 py-4 text-xs uppercase tracking-widest hover:bg-gold transition-colors"
              >
                Shop Now <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/about"
                className="inline-flex items-center gap-2 border border-background/40 text-background px-8 py-4 text-xs uppercase tracking-widest hover:border-gold hover:text-gold transition-colors"
              >
                Our Story
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="mx-auto max-w-7xl px-5 md:px-10 py-24">
        <div className="flex items-end justify-between mb-12">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">Explore</p>
            <h2 className="font-serif text-4xl md:text-5xl mt-2 text-charcoal">By Category</h2>
          </div>
          <Link to="/shop" className="hidden md:inline-flex text-xs uppercase tracking-widest link-underline text-charcoal">
            View all
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {CATEGORIES.map((c) => (
            <Link
              key={c.name}
              to="/shop"
              search={{ category: c.name }}
              className="group block"
            >
              <div className="aspect-square overflow-hidden bg-secondary">
                <img
                  src={c.image}
                  alt={c.name}
                  loading="lazy"
                  width={800}
                  height={800}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </div>
              <div className="pt-4 text-center md:text-left">
                <h3 className="font-serif text-lg text-charcoal">{c.name}</h3>
                <p className="text-xs text-muted-foreground mt-1 hidden md:block">{c.blurb}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* BESTSELLERS */}
      <section className="bg-secondary/40">
        <div className="mx-auto max-w-7xl px-5 md:px-10 py-24">
          <div className="text-center mb-14">
            <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">Loved most</p>
            <h2 className="font-serif text-4xl md:text-5xl mt-2 text-charcoal">Bestsellers</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {bestsellers.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      </section>

      {/* BRAND STORY */}
      <section className="bg-charcoal text-background">
        <div className="mx-auto max-w-7xl px-5 md:px-10 py-24 grid md:grid-cols-2 gap-14 items-center">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-gold">Our Craft</p>
            <h2 className="font-serif text-4xl md:text-5xl mt-3 text-background">
              A hundred years of Kashmiri silversmithing, in every piece.
            </h2>
            <p className="mt-6 text-background/70 leading-relaxed">
              Silver Point is rooted in the artisan heritage of Srinagar. Each ring, necklace and pendant is hand-worked in our Hari Singh High Street atelier using 925 Sterling and 999 Fine Silver — hallmarked, honest, and made to be worn for generations.
            </p>
            <Link
              to="/about"
              className="mt-10 inline-flex items-center gap-2 border border-background/40 text-background px-8 py-4 text-xs uppercase tracking-widest hover:border-gold hover:text-gold transition-colors"
            >
              Meet the Craft <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="aspect-[4/3] overflow-hidden">
            <img src={storyImg} alt="Master silversmith at work" loading="lazy" width={1200} height={900} className="h-full w-full object-cover" />
          </div>
        </div>
      </section>

      {/* VISIT US */}
      <section className="mx-auto max-w-7xl px-5 md:px-10 py-24">
        <div className="text-center mb-12">
          <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">Come by</p>
          <h2 className="font-serif text-4xl md:text-5xl mt-2 text-charcoal">Visit Us</h2>
        </div>
        <div className="grid md:grid-cols-2 gap-10 items-stretch">
          <div className="space-y-6 self-center">
            <div className="flex gap-4">
              <MapPin className="h-5 w-5 text-gold shrink-0 mt-1" />
              <div>
                <p className="text-xs uppercase tracking-widest text-muted-foreground">Address</p>
                <p className="font-serif text-xl text-charcoal mt-1">Hari Singh High Street<br />Srinagar, Jammu &amp; Kashmir</p>
              </div>
            </div>
            <div className="flex gap-4">
              <Phone className="h-5 w-5 text-gold shrink-0 mt-1" />
              <div>
                <p className="text-xs uppercase tracking-widest text-muted-foreground">Phone</p>
                <a href="tel:9541111242" className="font-serif text-xl text-charcoal mt-1 block hover:text-gold transition-colors">9541111242</a>
              </div>
            </div>
            <div className="flex gap-4">
              <Clock className="h-5 w-5 text-gold shrink-0 mt-1" />
              <div>
                <p className="text-xs uppercase tracking-widest text-muted-foreground">Hours</p>
                <p className="font-serif text-xl text-charcoal mt-1">Monday to Saturday<br />10am — 7pm</p>
              </div>
            </div>
          </div>
          <div className="aspect-[4/3] md:aspect-auto bg-secondary flex items-center justify-center border border-border">
            <div className="text-center text-muted-foreground p-6">
              <MapPin className="h-8 w-8 mx-auto text-gold" />
              <p className="mt-3 text-sm">Google Maps embed</p>
              <p className="text-xs">Hari Singh High Street, Srinagar</p>
            </div>
          </div>
        </div>
      </section>

      {/* NEWSLETTER */}
      <section className="bg-secondary/40">
        <div className="mx-auto max-w-3xl px-5 md:px-10 py-20 text-center">
          <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">Newsletter</p>
          <h2 className="font-serif text-4xl md:text-5xl mt-2 text-charcoal">Join the Circle</h2>
          <p className="mt-4 text-muted-foreground">New pieces, quiet drops, and a little of Kashmir in your inbox.</p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              toast.success("Welcome to the circle.");
              (e.currentTarget as HTMLFormElement).reset();
            }}
            className="mt-8 flex max-w-md mx-auto border-b border-charcoal/30 focus-within:border-gold transition-colors"
          >
            <input
              type="email"
              required
              placeholder="Your email"
              className="flex-1 bg-transparent px-1 py-3 text-charcoal placeholder:text-muted-foreground focus:outline-none"
            />
            <button className="text-xs uppercase tracking-widest px-4 py-3 text-charcoal hover:text-gold transition-colors">
              Join
            </button>
          </form>
        </div>
      </section>

      <Footer />
    </div>
  );
}
import { createFileRoute, notFound, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Heart, Minus, Plus, ChevronDown } from "lucide-react";
import { toast } from "sonner";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { ProductCard } from "@/components/site/ProductCard";
import { findBySlug, PRODUCTS } from "@/lib/products";
import { inr } from "@/lib/format";
import { useCart } from "@/lib/cart";
import { useMetalRates } from "@/hooks/use-metal-rates";

function ImageMagnifier({ src, alt }: { src: string, alt: string }) {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [showMagnifier, setShowMagnifier] = useState(false);
  const [cursorPosition, setCursorPosition] = useState({ x: 0, y: 0 });

  return (
    <div 
      className="relative aspect-square overflow-hidden bg-secondary w-full cursor-crosshair"
      onMouseEnter={() => setShowMagnifier(true)}
      onMouseLeave={() => setShowMagnifier(false)}
      onMouseMove={(e) => {
        const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
        const x = ((e.clientX - left) / width) * 100;
        const y = ((e.clientY - top) / height) * 100;
        setPosition({ x, y });
        setCursorPosition({ x: e.clientX - left, y: e.clientY - top });
      }}
    >
      <img src={src} alt={alt} className="h-full w-full object-cover" />
      {showMagnifier && (
        <div
          className="pointer-events-none absolute border border-gold/50 shadow-2xl hidden md:block"
          style={{
            left: `${cursorPosition.x - 150}px`,
            top: `${cursorPosition.y - 150}px`,
            width: "300px",
            height: "300px",
            backgroundImage: `url(${src})`,
            backgroundPosition: `${position.x}% ${position.y}%`,
            backgroundSize: "250%",
            backgroundRepeat: "no-repeat",
            zIndex: 50,
            borderRadius: "4px",
          }}
        />
      )}
    </div>
  );
}

export const Route = createFileRoute("/shop/$slug")({
  loader: ({ params }) => {
    const product = findBySlug(params.slug);
    if (!product) throw notFound();
    return { product };
  },
  head: ({ loaderData }) => {
    if (!loaderData) return { meta: [{ title: "Not found | Silver Point" }, { name: "robots", content: "noindex" }] };
    const { product } = loaderData;
    return {
      meta: [
        { title: `${product.name} | Silver Point — Srinagar` },
        { name: "description", content: product.description },
        { property: "og:title", content: `${product.name} | Silver Point` },
        { property: "og:description", content: product.description },
        { property: "og:image", content: product.image },
      ],
    };
  },
  notFoundComponent: () => (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="mx-auto max-w-3xl px-6 py-32 text-center">
        <h1 className="font-serif text-5xl text-charcoal">Piece not found</h1>
        <p className="mt-4 text-muted-foreground">This piece isn't in the collection right now.</p>
        <Link to="/shop" className="mt-8 inline-block bg-charcoal text-background px-8 py-4 text-xs uppercase tracking-widest hover:bg-gold hover:text-charcoal transition-colors">Back to shop</Link>
      </div>
      <Footer />
    </div>
  ),
  errorComponent: () => (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="mx-auto max-w-3xl px-6 py-32 text-center">
        <h1 className="font-serif text-4xl text-charcoal">Something went wrong</h1>
        <Link to="/shop" className="mt-8 inline-block underline">Back to shop</Link>
      </div>
      <Footer />
    </div>
  ),
  component: ProductPage,
});

function ProductPage() {
  const { product } = Route.useLoaderData();
  const [size, setSize] = useState(product.sizes[0]);
  const [qty, setQty] = useState(1);
  const [openAccordion, setOpenAccordion] = useState<string | null>("details");
  const { add } = useCart();
  const { rates, calculatePrice, loading: ratesLoading } = useMetalRates();

  const related = PRODUCTS.filter((p) => p.category === product.category && p.id !== product.id).slice(0, 4);

  const finalPrice = (product.weight_grams && product.making_charges)
    ? calculatePrice(product.weight_grams, product.purity, product.making_charges)
    : product.price;

  const handleAdd = () => {
    add({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      price: finalPrice,
      image: product.image,
      size,
      qty,
    });
    toast.success(`${product.name} added to your bag`);
  };

  const acc = (id: string, title: string, body: React.ReactNode) => (
    <div className="border-t border-border">
      <button
        onClick={() => setOpenAccordion(openAccordion === id ? null : id)}
        className="flex w-full items-center justify-between py-5 text-left text-sm uppercase tracking-widest text-charcoal"
      >
        {title}
        <ChevronDown className={`h-4 w-4 transition-transform ${openAccordion === id ? "rotate-180" : ""}`} />
      </button>
      {openAccordion === id && <div className="pb-6 text-sm text-muted-foreground leading-relaxed">{body}</div>}
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <section className="mx-auto max-w-7xl px-5 md:px-10 py-10 grid md:grid-cols-2 gap-12">
        <div>
          <ImageMagnifier src={product.image} alt={product.name} />
          <div className="mt-4 grid grid-cols-4 gap-3">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="aspect-square overflow-hidden bg-secondary cursor-pointer border border-transparent hover:border-gold transition-colors">
                <img src={product.image} alt="" loading="lazy" className="h-full w-full object-cover opacity-90" />
              </div>
            ))}
          </div>
        </div>

        <div>
          <Link to="/shop" search={{ category: product.category }} className="text-xs uppercase tracking-widest text-muted-foreground hover:text-gold transition-colors">
            ← {product.category}
          </Link>
          <h1 className="font-serif text-4xl md:text-5xl mt-3 text-charcoal">{product.name}</h1>
          <div className="mt-3 flex items-center gap-3">
            <span className="text-[10px] uppercase tracking-widest bg-secondary text-charcoal px-2 py-1">{product.purity}</span>
            <span className="text-xs text-muted-foreground">SKU · {product.sku}</span>
          </div>
          
          <div className="mt-6">
            <div className="flex items-end gap-3">
              <p className="font-serif text-3xl text-charcoal">
                {ratesLoading ? "..." : inr(finalPrice)}
              </p>
              <span className="text-xs text-muted-foreground mb-1">(Incl. GST)</span>
            </div>
            
            {/* Dynamic Pricing Breakdown */}
            {product.weight_grams && product.making_charges && !ratesLoading && (
              <div className="mt-3 bg-secondary/50 p-3 text-xs text-muted-foreground flex flex-col gap-1 rounded-sm border border-border/50">
                <div className="flex justify-between">
                  <span>Metal Value ({product.weight_grams}g)</span>
                  <span>{inr(product.weight_grams * (product.purity.toLowerCase().includes("silver") ? rates.silver : rates.gold))}</span>
                </div>
                <div className="flex justify-between">
                  <span>Making Charges</span>
                  <span>{inr(product.making_charges)}</span>
                </div>
                <div className="flex justify-between border-t border-border pt-1 mt-1 font-medium text-charcoal">
                  <span>Total</span>
                  <span>{inr(finalPrice)}</span>
                </div>
              </div>
            )}
          </div>

          <p className="mt-6 text-muted-foreground leading-relaxed">{product.description}</p>

          <div className="mt-8">
            <p className="text-xs uppercase tracking-widest text-charcoal mb-3">Size</p>
            <div className="flex flex-wrap gap-2">
              {product.sizes.map((s: string) => (
                <button
                  key={s}
                  onClick={() => setSize(s)}
                  className={`min-w-[3rem] px-4 py-2 text-sm border transition-colors ${size === s ? "border-charcoal bg-charcoal text-background" : "border-border hover:border-charcoal"}`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-6">
            <p className="text-xs uppercase tracking-widest text-charcoal mb-3">Quantity</p>
            <div className="inline-flex items-center border border-border">
              <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="px-3 py-2 hover:bg-secondary" aria-label="Decrease"><Minus className="h-4 w-4" /></button>
              <span className="w-12 text-center text-sm">{qty}</span>
              <button onClick={() => setQty((q) => q + 1)} className="px-3 py-2 hover:bg-secondary" aria-label="Increase"><Plus className="h-4 w-4" /></button>
            </div>
          </div>

          <div className="mt-8 flex flex-col sm:flex-row gap-3">
            <button
              onClick={handleAdd}
              disabled={product.stock === 0}
              className="flex-1 bg-charcoal text-background px-8 py-4 text-xs uppercase tracking-widest hover:bg-gold hover:text-charcoal transition-colors disabled:opacity-50"
            >
              {product.stock === 0 ? "Sold out" : "Add to Bag"}
            </button>
            <button
              onClick={() => toast.success("Saved to wishlist")}
              className="inline-flex items-center justify-center gap-2 border border-charcoal px-6 py-4 text-xs uppercase tracking-widest hover:bg-charcoal hover:text-background transition-colors"
            >
              <Heart className="h-4 w-4" /> Wishlist
            </button>
          </div>

          <div className="mt-10">
            {acc("details", "Product Details", (
              <ul className="space-y-1">
                <li>Material: {product.purity}</li>
                <li>Category: {product.category}</li>
                <li>Handcrafted in Srinagar, Jammu &amp; Kashmir</li>
                <li>Hallmarked</li>
              </ul>
            ))}
            {acc("care", "Care Instructions", (
              <p>Store in the provided pouch away from moisture. Clean gently with a soft silver cloth. Avoid contact with perfumes and lotions to preserve shine.</p>
            ))}
            {acc("shipping", "Shipping & Returns", (
              <p>Free shipping across India on orders above ₹999. Standard delivery 5–7 business days. Easy 7-day return on unworn pieces in original packaging.</p>
            ))}
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="bg-secondary/40">
          <div className="mx-auto max-w-7xl px-5 md:px-10 py-20">
            <h2 className="font-serif text-3xl md:text-4xl text-charcoal mb-10">You May Also Like</h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
              {related.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          </div>
        </section>
      )}

      <Footer />
    </div>
  );
}
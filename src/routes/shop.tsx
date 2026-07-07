import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { z } from "zod";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { ProductCard } from "@/components/site/ProductCard";
import { PRODUCTS, type Category } from "@/lib/products";

const searchSchema = z.object({
  category: z.enum(["Rings", "Necklaces", "Bracelets", "Earrings", "Pendants"]).optional(),
});

export const Route = createFileRoute("/shop")({
  validateSearch: searchSchema,
  head: () => ({
    meta: [
      { title: "Shop | Silver Point — Srinagar" },
      { name: "description", content: "Shop handcrafted silver jewellery from Silver Point Srinagar — rings, necklaces, bracelets, earrings and pendants in 925 Sterling and 999 Fine Silver." },
      { property: "og:title", content: "Shop | Silver Point" },
      { property: "og:description", content: "Handcrafted 925 Sterling & 999 Fine Silver from Srinagar." },
    ],
  }),
  component: ShopPage,
});

const ALL_CATEGORIES: Category[] = ["Rings", "Necklaces", "Bracelets", "Earrings", "Pendants"];
const PURITIES = ["925 Sterling", "999 Fine Silver"] as const;

type Sort = "featured" | "price-asc" | "price-desc" | "newest";

function ShopPage() {
  const { category: initialCat } = Route.useSearch();
  const [cats, setCats] = useState<Set<Category>>(new Set(initialCat ? [initialCat] : []));
  const [purities, setPurities] = useState<Set<string>>(new Set());
  const [maxPrice, setMaxPrice] = useState(5000);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sort, setSort] = useState<Sort>("featured");

  const filtered = useMemo(() => {
    let list = PRODUCTS.filter((p) => {
      if (cats.size && !cats.has(p.category)) return false;
      if (purities.size && !purities.has(p.purity)) return false;
      if (p.price > maxPrice) return false;
      if (inStockOnly && p.stock <= 0) return false;
      return true;
    });
    switch (sort) {
      case "price-asc": list = [...list].sort((a, b) => a.price - b.price); break;
      case "price-desc": list = [...list].sort((a, b) => b.price - a.price); break;
      case "featured": list = [...list].sort((a, b) => Number(b.featured) - Number(a.featured)); break;
      case "newest": list = [...list].sort((a, b) => Number(b.id) - Number(a.id)); break;
    }
    return list;
  }, [cats, purities, maxPrice, inStockOnly, sort]);

  const toggle = <T,>(set: Set<T>, val: T, upd: (s: Set<T>) => void) => {
    const next = new Set(set);
    next.has(val) ? next.delete(val) : next.add(val);
    upd(next);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <section className="mx-auto max-w-7xl px-5 md:px-10 pt-10 pb-6">
        <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">The Collection</p>
        <h1 className="font-serif text-5xl md:text-6xl mt-2 text-charcoal">Shop</h1>
        <p className="mt-3 text-muted-foreground max-w-xl">Every piece handcrafted in our Srinagar atelier. Hallmarked silver, made to be worn forever.</p>
      </section>

      <section className="mx-auto max-w-7xl px-5 md:px-10 pb-24 grid md:grid-cols-[240px_1fr] gap-10">
        <aside className="space-y-8 md:sticky md:top-24 h-max">
          <div>
            <h3 className="text-xs uppercase tracking-widest text-charcoal mb-4">Category</h3>
            <div className="space-y-2">
              {ALL_CATEGORIES.map((c) => (
                <label key={c} className="flex items-center gap-3 text-sm cursor-pointer group">
                  <input
                    type="checkbox"
                    checked={cats.has(c)}
                    onChange={() => toggle(cats, c, setCats)}
                    className="accent-charcoal"
                  />
                  <span className="group-hover:text-gold transition-colors">{c}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-xs uppercase tracking-widest text-charcoal mb-4">Price</h3>
            <input
              type="range"
              min={500}
              max={5000}
              step={100}
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-full accent-charcoal"
            />
            <p className="text-xs text-muted-foreground mt-2">Up to ₹{maxPrice.toLocaleString("en-IN")}</p>
          </div>

          <div>
            <h3 className="text-xs uppercase tracking-widest text-charcoal mb-4">Purity</h3>
            <div className="space-y-2">
              {PURITIES.map((p) => (
                <label key={p} className="flex items-center gap-3 text-sm cursor-pointer group">
                  <input
                    type="checkbox"
                    checked={purities.has(p)}
                    onChange={() => toggle(purities, p, setPurities)}
                    className="accent-charcoal"
                  />
                  <span className="group-hover:text-gold transition-colors">{p}</span>
                </label>
              ))}
            </div>
          </div>

          <label className="flex items-center gap-3 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={(e) => setInStockOnly(e.target.checked)}
              className="accent-charcoal"
            />
            <span>In stock only</span>
          </label>
        </aside>

        <div>
          <div className="flex items-center justify-between mb-8 pb-4 border-b border-border">
            <p className="text-sm text-muted-foreground">{filtered.length} pieces</p>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as Sort)}
              className="bg-transparent border border-border px-3 py-2 text-sm focus:border-gold focus:outline-none"
            >
              <option value="featured">Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="newest">Newest</option>
            </select>
          </div>
          {filtered.length === 0 ? (
            <div className="text-center py-24 text-muted-foreground">
              <p className="font-serif text-2xl text-charcoal">Nothing matches those filters.</p>
              <p className="mt-2 text-sm">Try loosening a filter or two.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {filtered.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
}
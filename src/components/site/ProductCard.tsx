import { Link } from "@tanstack/react-router";
import { inr } from "@/lib/format";
import type { Product } from "@/lib/products";

export function ProductCard({ product }: { product: Product }) {
  return (
    <Link
      to="/shop/$slug"
      params={{ slug: product.slug }}
      className="group block"
    >
      <div className="relative aspect-square overflow-hidden bg-secondary">
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          width={800}
          height={800}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <span className="absolute top-3 left-3 text-[10px] uppercase tracking-widest bg-background/90 text-charcoal px-2 py-1">
          {product.purity}
        </span>
      </div>
      <div className="pt-4 flex items-start justify-between gap-3">
        <div>
          <h3 className="font-serif text-lg leading-tight text-charcoal">{product.name}</h3>
          <p className="text-xs uppercase tracking-widest text-muted-foreground mt-1">{product.category}</p>
        </div>
        <p className="font-serif text-lg text-charcoal">{inr(product.price)}</p>
      </div>
    </Link>
  );
}
import ringImg from "@/assets/cat-rings.jpg";
import necklaceImg from "@/assets/cat-necklaces.jpg";
import braceletImg from "@/assets/cat-bracelets.jpg";
import earringImg from "@/assets/cat-earrings.jpg";
import pendantImg from "@/assets/cat-pendants.jpg";

export type Category = "Rings" | "Necklaces" | "Bracelets" | "Earrings" | "Pendants";

export type Product = {
  id: string;
  slug: string;
  name: string;
  category: Category;
  price: number; // Base/fallback price
  weight_grams?: number;
  making_charges?: number;
  purity: "925 Sterling" | "999 Fine Silver";
  description: string;
  sizes: string[];
  stock: number;
  featured: boolean;
  image: string;
  sku: string;
};

const imgFor: Record<Category, string> = {
  Rings: ringImg,
  Necklaces: necklaceImg,
  Bracelets: braceletImg,
  Earrings: earringImg,
  Pendants: pendantImg,
};

export const CATEGORIES: { name: Category; image: string; blurb: string }[] = [
  { name: "Rings", image: ringImg, blurb: "Handcrafted bands & statement pieces" },
  { name: "Necklaces", image: necklaceImg, blurb: "Chains that carry a story" },
  { name: "Bracelets", image: braceletImg, blurb: "Woven, cuffed, timeless" },
  { name: "Earrings", image: earringImg, blurb: "Delicate silhouettes for every day" },
  { name: "Pendants", image: pendantImg, blurb: "Motifs from the valley" },
];

const raw: Omit<Product, "image" | "sku">[] = [
  { id: "1", slug: "kashmiri-chinar-ring", name: "Kashmiri Chinar Ring", category: "Rings", price: 1450, weight_grams: 4.5, making_charges: 450, purity: "925 Sterling", description: "A hand-etched chinar leaf motif wraps around a solid 925 sterling band. Made by hand in our Srinagar atelier.", sizes: ["6", "7", "8", "9"], stock: 12, featured: true },
  { id: "2", slug: "paisley-band-ring", name: "Paisley Band Ring", category: "Rings", price: 1180, weight_grams: 3.2, making_charges: 350, purity: "925 Sterling", description: "Delicate paisley engravings inspired by Kashmiri shawls, worked into a comfortable everyday band.", sizes: ["6", "7", "8"], stock: 8, featured: false },
  { id: "3", slug: "jhelum-solitaire-ring", name: "Jhelum Solitaire Ring", category: "Rings", price: 2650, weight_grams: 5.8, making_charges: 800, purity: "925 Sterling", description: "A single cubic zirconia set in an oxidised silver crown, named after the river that runs through the valley.", sizes: ["6", "7", "8", "9", "10"], stock: 5, featured: true },
  { id: "4", slug: "dal-lake-chain-necklace", name: "Dal Lake Chain Necklace", category: "Necklaces", price: 2200, weight_grams: 8.5, making_charges: 950, purity: "999 Fine Silver", description: "A finely spun 999 fine silver chain with a hand-set stone pendant. Rhodium finished for lasting shine.", sizes: ["16 in", "18 in", "20 in"], stock: 9, featured: true },
  { id: "5", slug: "shikara-drop-necklace", name: "Shikara Drop Necklace", category: "Necklaces", price: 1890, weight_grams: 6.2, making_charges: 700, purity: "925 Sterling", description: "A slender chain carrying a shikara-inspired drop. Lightweight, layers beautifully.", sizes: ["16 in", "18 in"], stock: 7, featured: false },
  { id: "6", slug: "braided-cuff-bracelet", name: "Braided Cuff Bracelet", category: "Bracelets", price: 2450, weight_grams: 15.0, making_charges: 1100, purity: "925 Sterling", description: "A hand-woven cuff in solid sterling — substantial, sculptural, worn for a lifetime.", sizes: ["S", "M", "L"], stock: 6, featured: true },
  { id: "7", slug: "twist-rope-bracelet", name: "Twist Rope Bracelet", category: "Bracelets", price: 1350, weight_grams: 10.5, making_charges: 600, purity: "925 Sterling", description: "A classic twisted-rope silver bracelet with a secure box clasp.", sizes: ["S", "M", "L"], stock: 11, featured: false },
  { id: "8", slug: "filigree-drop-earrings", name: "Filigree Drop Earrings", category: "Earrings", price: 1650, weight_grams: 7.8, making_charges: 800, purity: "925 Sterling", description: "Openwork filigree drops with a small freshwater pearl accent. Kashmiri craftsmanship at its finest.", sizes: ["One size"], stock: 10, featured: true },
  { id: "9", slug: "himalayan-hoop-earrings", name: "Himalayan Hoop Earrings", category: "Earrings", price: 950, weight_grams: 4.0, making_charges: 350, purity: "925 Sterling", description: "Slim, polished hoops in sterling silver. Everyday essentials.", sizes: ["S", "M"], stock: 15, featured: false },
  { id: "10", slug: "chinar-leaf-earrings", name: "Chinar Leaf Studs", category: "Earrings", price: 780, weight_grams: 2.5, making_charges: 400, purity: "925 Sterling", description: "Miniature chinar leaves as delicate silver studs. Light enough to forget you're wearing them.", sizes: ["One size"], stock: 20, featured: false },
  { id: "11", slug: "teardrop-filigree-pendant", name: "Teardrop Filigree Pendant", category: "Pendants", price: 1290, weight_grams: 5.0, making_charges: 500, purity: "925 Sterling", description: "An ornate teardrop pendant with hand-worked scrollwork. Includes an 18-inch chain.", sizes: ["One size"], stock: 8, featured: true },
  { id: "12", slug: "moonstone-pendant", name: "Moonstone Pendant", category: "Pendants", price: 3450, weight_grams: 12.0, making_charges: 1400, purity: "999 Fine Silver", description: "A cabochon moonstone bezel-set in 999 fine silver — a piece for quiet occasions.", sizes: ["One size"], stock: 4, featured: false },
];

let counters: Record<string, number> = {};
export const PRODUCTS: Product[] = raw.map((p) => {
  const key = p.category.slice(0, 3).toUpperCase();
  counters[key] = (counters[key] ?? 0) + 1;
  const sku = `SP-${key}-${String(counters[key]).padStart(4, "0")}`;
  return { ...p, image: imgFor[p.category], sku };
});

export const findBySlug = (slug: string) => PRODUCTS.find((p) => p.slug === slug);

/** Map a raw Supabase DB row to our frontend Product type */
export function mapDbProduct(row: any): Product {
  return {
    id: String(row.id),
    slug: row.slug ?? String(row.id),
    name: row.name,
    category: row.category as Category,
    price: row.price ?? 0,
    weight_grams: row.weight_grams ?? undefined,
    making_charges: row.making_charges ?? undefined,
    purity: row.purity as Product["purity"],
    description: row.description ?? "",
    sizes: Array.isArray(row.sizes) ? row.sizes : ["One size"],
    stock: row.stock ?? 0,
    featured: row.featured ?? false,
    image: row.image ?? "",
    sku: row.sku ?? "",
  };
}
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState, useMemo } from "react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/hooks/use-auth";
import { PRODUCTS } from "@/lib/products";
import { toast } from "sonner";
import { inr } from "@/lib/format";
import {
  Search,
  Plus,
  Download,
  CheckCircle,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Edit2,
  Trash2,
  Check,
  X
} from "lucide-react";

export const Route = createFileRoute("/admin/products")({
  component: AdminProductsPage,
});

function AdminProductsPage() {
  const { user } = useAuth();
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [stockFilter, setStockFilter] = useState("all");
  const [sortField, setSortField] = useState("newest");

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 15;

  // Selection states for bulk actions
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // Inline editing stock state
  const [editingStockId, setEditingStockId] = useState<string | null>(null);
  const [tempStockValue, setTempStockValue] = useState("");

  // Restock Modal state
  const [restockProduct, setRestockProduct] = useState<any | null>(null);
  const [restockQty, setRestockQty] = useState("");

  async function fetchProducts() {
    try {
      setLoading(true);
      if (localStorage.getItem("mock_admin") === "true") {
        setProducts(PRODUCTS);
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("products")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setProducts(data || []);
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Failed to load products.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchProducts();
  }, []);

  // Filtered & Sorted products calculation
  const filteredAndSorted = useMemo(() => {
    let result = [...products];

    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q)
      );
    }

    // Category filter
    if (categoryFilter !== "all") {
      result = result.filter((p) => p.category === categoryFilter);
    }

    // Stock status filter
    if (stockFilter !== "all") {
      if (stockFilter === "instock") {
        result = result.filter((p) => p.stock > 5);
      } else if (stockFilter === "lowstock") {
        result = result.filter((p) => p.stock >= 1 && p.stock <= 5);
      } else if (stockFilter === "outstock") {
        result = result.filter((p) => p.stock === 0);
      }
    }

    // Sorting
    result.sort((a, b) => {
      switch (sortField) {
        case "name-asc":
          return a.name.localeCompare(b.name);
        case "price-asc":
          return a.price - b.price;
        case "price-desc":
          return b.price - a.price;
        case "stock-desc":
          return b.stock - a.stock;
        case "newest":
        default:
          return b.id.localeCompare(a.id); // uuid comparison
      }
    });

    return result;
  }, [products, searchQuery, categoryFilter, stockFilter, sortField]);

  // Pagination calculations
  const totalPages = Math.ceil(filteredAndSorted.length / itemsPerPage) || 1;
  const paginatedProducts = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredAndSorted.slice(start, start + itemsPerPage);
  }, [filteredAndSorted, currentPage]);

  useEffect(() => {
    // Reset page if filters filter out everything
    if (currentPage > totalPages) {
      setCurrentPage(1);
    }
  }, [totalPages, currentPage]);

  // Bulk Actions
  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      const pageIds = paginatedProducts.map((p) => p.id);
      setSelectedIds(new Set([...selectedIds, ...pageIds]));
    } else {
      const next = new Set(selectedIds);
      paginatedProducts.forEach((p) => next.delete(p.id));
      setSelectedIds(next);
    }
  };

  const handleSelectRow = (id: string, checked: boolean) => {
    const next = new Set(selectedIds);
    if (checked) {
      next.add(id);
    } else {
      next.delete(id);
    }
    setSelectedIds(next);
  };

  const handleBulkFeatured = async (featuredState: boolean) => {
    if (selectedIds.size === 0) return;

    if (featuredState) {
      // Check current featured count
      const featuredCount = products.filter((p) => p.featured).length;
      const willBeFeaturedCount = Array.from(selectedIds).filter(
        (id) => !products.find((p) => p.id === id)?.featured
      ).length;

      if (featuredCount + willBeFeaturedCount > 8) {
        toast.error("Cannot feature selected items. Maximum of 8 featured products limit reached.");
        return;
      }
    }

    try {
      const { error } = await supabase
        .from("products")
        .update({ featured: featuredState })
        .in("id", Array.from(selectedIds));

      if (error) throw error;

      toast.success("Bulk updated featured status.");
      setSelectedIds(new Set());
      fetchProducts();
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Failed bulk update.");
    }
  };

  const handleBulkDelete = async () => {
    if (selectedIds.size === 0) return;
    if (!window.confirm(`Are you sure you want to delete ${selectedIds.size} selected products?`)) return;

    try {
      const { error } = await supabase
        .from("products")
        .delete()
        .in("id", Array.from(selectedIds));

      if (error) throw error;

      toast.success("Successfully deleted selected products.");
      setSelectedIds(new Set());
      fetchProducts();
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Failed to bulk delete.");
    }
  };

  // Toggle Featured status inline
  const handleToggleFeatured = async (product: any) => {
    const nextFeaturedState = !product.featured;

    if (nextFeaturedState) {
      // Check current featured count limit
      const currentlyFeatured = products.filter((p) => p.featured).length;
      if (currentlyFeatured >= 8) {
        toast.warning("Cannot feature more than 8 products. Please unfeature another item first.");
        return;
      }
    }

    try {
      const { error } = await supabase
        .from("products")
        .update({ featured: nextFeaturedState })
        .eq("id", product.id);

      if (error) throw error;

      setProducts(
        products.map((p) => (p.id === product.id ? { ...p, featured: nextFeaturedState } : p))
      );
      toast.success(`Product ${nextFeaturedState ? "marked" : "unmarked"} as Featured.`);
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Failed to update featured status.");
    }
  };

  // Inline Stock Edit
  const startEditingStock = (p: any) => {
    setEditingStockId(p.id);
    setTempStockValue(String(p.stock));
  };

  const saveInlineStock = async (p: any) => {
    const newStock = parseInt(tempStockValue, 10);
    if (isNaN(newStock) || newStock < 0) {
      toast.error("Please enter a valid stock quantity.");
      setEditingStockId(null);
      return;
    }

    if (newStock === p.stock) {
      setEditingStockId(null);
      return;
    }

    try {
      // 1. Update products table
      const { error: pError } = await supabase
        .from("products")
        .update({ stock: newStock, last_updated: new Date().toISOString() })
        .eq("id", p.id);

      if (pError) throw pError;

      // 2. Log change to stock_history
      const changeAmount = newStock - p.stock;
      const { error: hError } = await supabase.from("stock_history").insert([
        {
          product_id: p.id,
          product_name: p.name,
          previous_stock: p.stock,
          new_stock: newStock,
          change_amount: changeAmount,
          changed_by: user?.email || "Admin",
        },
      ]);

      if (hError) console.warn("Failed to log to stock history:", hError);

      setProducts(products.map((prod) => (prod.id === p.id ? { ...prod, stock: newStock } : prod)));
      toast.success("Stock level updated.");
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Failed to update stock level.");
    } finally {
      setEditingStockId(null);
    }
  };

  // Delete individual product
  const handleDeleteProduct = async (p: any) => {
    if (!window.confirm(`Are you sure you want to delete "${p.name}"?`)) return;

    try {
      const { error } = await supabase.from("products").delete().eq("id", p.id);
      if (error) throw error;

      setProducts(products.filter((prod) => prod.id !== p.id));
      toast.success(`"${p.name}" deleted successfully.`);
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Failed to delete product.");
    }
  };

  // Export to CSV
  const exportToCSV = () => {
    const headers = ["Name", "Category", "Purity", "SKU", "Price (INR)", "Stock", "Featured", "URL Slug"];
    const rows = filteredAndSorted.map((p) => [
      p.name,
      p.category,
      p.purity,
      p.sku,
      p.price,
      p.stock,
      p.featured ? "Yes" : "No",
      p.slug
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [
        headers.join(","),
        ...rows.map((row) =>
          row.map((val) => `"${String(val).replace(/"/g, '""')}"`).join(",")
        )
      ].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `silver_point_products_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Quick Restock action from sidebar
  const handleQuickRestockSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!restockProduct) return;
    const qty = parseInt(restockQty, 10);
    if (isNaN(qty) || qty <= 0) {
      toast.error("Please enter a valid positive quantity.");
      return;
    }

    const previousStock = restockProduct.stock;
    const newStock = previousStock + qty;

    try {
      // Update DB
      const { error: pError } = await supabase
        .from("products")
        .update({ stock: newStock, last_updated: new Date().toISOString() })
        .eq("id", restockProduct.id);

      if (pError) throw pError;

      // Log history
      const { error: hError } = await supabase.from("stock_history").insert([
        {
          product_id: restockProduct.id,
          product_name: restockProduct.name,
          previous_stock: previousStock,
          new_stock: newStock,
          change_amount: qty,
          changed_by: user?.email || "Admin",
        },
      ]);

      if (hError) console.warn(hError);

      setProducts(
        products.map((prod) =>
          prod.id === restockProduct.id ? { ...prod, stock: newStock } : prod
        )
      );
      toast.success(`Successfully restocked ${qty} units for ${restockProduct.name}`);
      setRestockProduct(null);
      setRestockQty("");
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Failed restock.");
    }
  };

  // Compute low stock list for right sidebar
  const lowStockItems = useMemo(() => {
    return products.filter((p) => p.stock <= 5);
  }, [products]);

  const allPageIds = paginatedProducts.map((p) => p.id);
  const isAllSelectedOnPage =
    allPageIds.length > 0 && allPageIds.every((id) => selectedIds.has(id));

  // Determine stock badge styles
  const getStockBadge = (stock: number) => {
    if (stock > 5) {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm text-xs font-semibold bg-emerald-100 text-emerald-800">
          In Stock
        </span>
      );
    } else if (stock >= 1 && stock <= 5) {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm text-xs font-semibold bg-amber-100 text-amber-800">
          Low Stock ({stock})
        </span>
      );
    } else {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm text-xs font-semibold bg-rose-100 text-rose-800">
          Out of Stock
        </span>
      );
    }
  };

  if (loading && products.length === 0) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="flex justify-between items-center">
          <div className="h-8 bg-charcoal/10 rounded w-1/4" />
          <div className="h-10 bg-charcoal/10 rounded w-32" />
        </div>
        <div className="h-12 bg-charcoal/10 rounded w-full" />
        <div className="h-96 bg-white border border-border rounded-sm" />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-8">
      {/* MAIN PRODUCTS LIST AREA */}
      <div className="space-y-6 min-w-0">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">Manage collection</p>
            <h1 className="font-serif text-3xl text-charcoal mt-1">Products</h1>
          </div>
          <div className="flex gap-3">
            <button
              onClick={exportToCSV}
              className="inline-flex items-center gap-2 border border-border bg-white text-charcoal px-4 py-2.5 text-xs uppercase tracking-widest hover:border-gold hover:text-gold transition-colors cursor-pointer"
            >
              <Download className="h-4 w-4" /> Export CSV
            </button>
            <Link
              to="/admin/products/new"
              className="inline-flex items-center gap-2 bg-charcoal text-background px-5 py-2.5 text-xs uppercase tracking-widest hover:bg-gold hover:text-charcoal transition-colors duration-200"
            >
              <Plus className="h-4 w-4" /> Add Product
            </Link>
          </div>
        </div>

        {/* SEARCH AND FILTERS PANEL */}
        <div className="bg-white border border-border p-4 flex flex-col md:flex-row gap-4 items-center shadow-sm">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by product name or SKU..."
              className="w-full pl-9 pr-4 py-2 bg-[#F8F5F0] border border-transparent focus:border-gold focus:bg-white text-base md:text-sm focus:outline-none transition-all placeholder:text-muted-foreground"
            />
          </div>

          <div className="flex flex-wrap md:flex-nowrap gap-3 w-full md:w-auto">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="bg-[#F8F5F0] border border-transparent focus:border-gold px-3 py-2 text-base md:text-sm focus:outline-none focus:bg-white flex-1 md:flex-none"
            >
              <option value="all">All Categories</option>
              <option value="Rings">Rings</option>
              <option value="Necklaces">Necklaces</option>
              <option value="Bracelets">Bracelets</option>
              <option value="Earrings">Earrings</option>
              <option value="Pendants">Pendants</option>
            </select>

            <select
              value={stockFilter}
              onChange={(e) => setStockFilter(e.target.value)}
              className="bg-[#F8F5F0] border border-transparent focus:border-gold px-3 py-2 text-base md:text-sm focus:outline-none focus:bg-white flex-1 md:flex-none"
            >
              <option value="all">All Stock Levels</option>
              <option value="instock">In Stock (&gt;5)</option>
              <option value="lowstock">Low Stock (1-5)</option>
              <option value="outstock">Out of Stock (0)</option>
            </select>

            <select
              value={sortField}
              onChange={(e) => setSortField(e.target.value)}
              className="bg-[#F8F5F0] border border-transparent focus:border-gold px-3 py-2 text-base md:text-sm focus:outline-none focus:bg-white flex-1 md:flex-none"
            >
              <option value="newest">Newest</option>
              <option value="name-asc">Name (A-Z)</option>
              <option value="price-asc">Price (Low-High)</option>
              <option value="price-desc">Price (High-Low)</option>
              <option value="stock-desc">Stock (High-Low)</option>
            </select>
          </div>
        </div>

        {/* BULK ACTIONS STRIP */}
        {selectedIds.size > 0 && (
          <div className="bg-charcoal text-background px-4 py-3 rounded-sm flex items-center justify-between shadow animate-in slide-in-from-top-2 duration-300">
            <span className="text-xs tracking-wider uppercase font-semibold">
              {selectedIds.size} products selected
            </span>
            <div className="flex gap-2">
              <button
                onClick={() => handleBulkFeatured(true)}
                className="bg-[#2a2a2a] text-xs uppercase tracking-widest px-3 py-1.5 rounded-sm hover:text-gold transition-colors cursor-pointer"
              >
                Feature
              </button>
              <button
                onClick={() => handleBulkFeatured(false)}
                className="bg-[#2a2a2a] text-xs uppercase tracking-widest px-3 py-1.5 rounded-sm hover:text-gold transition-colors cursor-pointer"
              >
                Unfeature
              </button>
              <button
                onClick={handleBulkDelete}
                className="bg-red-950 text-red-200 text-xs uppercase tracking-widest px-3 py-1.5 rounded-sm hover:bg-red-900 transition-colors cursor-pointer"
              >
                Delete Selected
              </button>
              <button
                onClick={() => setSelectedIds(new Set())}
                className="text-xs text-background/60 hover:text-background px-2"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* PRODUCTS TABLE */}
        <div className="bg-white border border-border shadow-sm overflow-x-auto">
          {paginatedProducts.length === 0 ? (
            <div className="text-center py-20 text-muted-foreground space-y-4">
              <p className="font-serif text-xl text-charcoal">No products found</p>
              <p className="text-sm">Try loosening your search query or filters.</p>
              <Link
                to="/admin/products/new"
                className="inline-block bg-charcoal text-background px-6 py-2.5 text-xs uppercase tracking-widest hover:bg-gold hover:text-charcoal transition-colors duration-200"
              >
                Add Product
              </Link>
            </div>
          ) : (
            <table className="w-full text-left border-collapse min-w-[800px]">
              <thead>
                <tr className="bg-[#1a1a1a] text-background uppercase text-[10px] tracking-widest border-b border-border">
                  <th className="py-4 px-4 w-10 text-center">
                    <input
                      type="checkbox"
                      checked={isAllSelectedOnPage}
                      onChange={(e) => handleSelectAll(e.target.checked)}
                      className="accent-gold cursor-pointer"
                    />
                  </th>
                  <th className="py-4 px-3 w-16">Thumbnail</th>
                  <th className="py-4 px-4 w-48">Name</th>
                  <th className="py-4 px-4 w-32">Category</th>
                  <th className="py-4 px-3 w-28">Purity</th>
                  <th className="py-4 px-4 w-32">SKU</th>
                  <th className="py-4 px-4 w-28">Price</th>
                  <th className="py-4 px-4 w-28">Stock</th>
                  <th className="py-4 px-3 w-20 text-center">Featured</th>
                  <th className="py-4 px-4 w-36">Status</th>
                  <th className="py-4 px-4 w-24 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedProducts.map((p, index) => {
                  const isSelected = selectedIds.has(p.id);
                  const isEditingStock = editingStockId === p.id;

                  return (
                    <tr
                      key={p.id}
                      className={`border-b border-border text-sm hover:bg-[#F8F5F0]/50 transition-colors ${
                        isSelected ? "bg-gold/5" : index % 2 === 0 ? "bg-white" : "bg-[#F8F5F0]/20"
                      }`}
                    >
                      <td className="py-3.5 px-4 text-center">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={(e) => handleSelectRow(p.id, e.target.checked)}
                          className="accent-gold cursor-pointer"
                        />
                      </td>
                      <td className="py-3.5 px-3">
                        <div className="w-10 h-10 bg-secondary overflow-hidden border border-border">
                          <img
                            src={p.image}
                            alt=""
                            className="w-full h-full object-cover"
                            loading="lazy"
                          />
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-serif text-charcoal font-medium">
                        {p.name}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="inline-block bg-charcoal/5 border border-charcoal/10 rounded-full px-2.5 py-0.5 text-xs text-charcoal">
                          {p.category}
                        </span>
                      </td>
                      <td className="py-3.5 px-3 text-xs text-muted-foreground">
                        {p.purity}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-xs text-charcoal">
                        {p.sku}
                      </td>
                      <td className="py-3.5 px-4 font-serif text-charcoal font-medium">
                        {inr(p.price)}
                      </td>
                      <td className="py-3.5 px-4">
                        {isEditingStock ? (
                          <div className="flex items-center gap-1">
                            <input
                              type="number"
                              value={tempStockValue}
                              onChange={(e) => setTempStockValue(e.target.value)}
                              className="w-16 border border-gold px-1.5 py-0.5 text-base md:text-sm focus:outline-none bg-white text-charcoal"
                              autoFocus
                              onKeyDown={(e) => {
                                if (e.key === "Enter") saveInlineStock(p);
                                if (e.key === "Escape") setEditingStockId(null);
                              }}
                            />
                            <button
                              onClick={() => saveInlineStock(p)}
                              className="text-emerald-600 hover:text-emerald-700 p-0.5"
                            >
                              <Check className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => setEditingStockId(null)}
                              className="text-destructive hover:text-red-700 p-0.5"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          </div>
                        ) : (
                          <div
                            onClick={() => startEditingStock(p)}
                            className="flex items-center gap-1.5 cursor-pointer group hover:text-gold transition-colors py-1"
                            title="Click to quickly edit stock"
                          >
                            <span className="font-medium underline decoration-dashed decoration-charcoal/20 group-hover:decoration-gold">
                              {p.stock}
                            </span>
                            <Edit2 className="h-3 w-3 opacity-0 group-hover:opacity-100 text-gold transition-all" />
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-3 text-center">
                        <label className="inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={p.featured}
                            onChange={() => handleToggleFeatured(p)}
                            className="sr-only peer"
                          />
                          <div className="relative w-9 h-5 bg-charcoal/15 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-charcoal/30 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-gold"></div>
                        </label>
                      </td>
                      <td className="py-3.5 px-4">
                        {getStockBadge(p.stock)}
                      </td>
                      <td className="py-3.5 px-4 text-right space-x-3">
                        <Link
                          to="/admin/products/$id/edit"
                          params={{ id: p.id }}
                          className="inline-block text-charcoal hover:text-gold transition-colors"
                          title="Edit"
                        >
                          <Edit2 className="h-4 w-4" />
                        </Link>
                        <button
                          onClick={() => handleDeleteProduct(p)}
                          className="text-destructive hover:text-red-500 transition-colors cursor-pointer inline-block"
                          title="Delete"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* PAGINATION CONTROLS */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-border bg-white px-4 py-3 shadow-sm">
            <p className="text-xs text-muted-foreground">
              Showing page <strong className="text-charcoal">{currentPage}</strong> of{" "}
              <strong className="text-charcoal">{totalPages}</strong> ({filteredAndSorted.length} items)
            </p>
            <div className="flex gap-2">
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(currentPage - 1)}
                className="p-2 border border-border rounded-sm hover:border-gold hover:text-gold transition-colors disabled:opacity-40 disabled:hover:text-charcoal disabled:hover:border-border cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(currentPage + 1)}
                className="p-2 border border-border rounded-sm hover:border-gold hover:text-gold transition-colors disabled:opacity-40 disabled:hover:text-charcoal disabled:hover:border-border cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* RIGHT PANEL - LOW STOCK ALERT PANEL */}
      <aside className="space-y-6">
        <div className="bg-white border border-border p-6 rounded-sm shadow-sm">
          <div className="flex items-center gap-2 border-b border-border pb-4 mb-4">
            <AlertTriangle className={`h-5 w-5 ${lowStockItems.length > 0 ? "text-amber-500" : "text-muted-foreground"}`} />
            <h2 className="font-serif text-lg text-charcoal">Low Stock Alert</h2>
          </div>

          {lowStockItems.length === 0 ? (
            <div className="py-8 text-center space-y-3">
              <CheckCircle className="h-8 w-8 text-emerald-500 mx-auto" />
              <p className="text-sm font-medium text-emerald-800">All products well stocked</p>
              <p className="text-xs text-muted-foreground">No current stock warnings.</p>
            </div>
          ) : (
            <div className="space-y-4 max-h-[450px] overflow-y-auto pr-1">
              {lowStockItems.map((item) => (
                <div key={item.id} className="flex gap-3 items-center justify-between border-b border-border pb-3 last:border-b-0 last:pb-0">
                  <div className="flex gap-2.5 items-center min-w-0">
                    <div className="w-10 h-10 bg-secondary border border-border overflow-hidden shrink-0">
                      <img src={item.image} alt="" className="w-full h-full object-cover" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-serif text-charcoal font-medium truncate" title={item.name}>
                        {item.name}
                      </p>
                      <p className="text-[10px] text-red-600 font-semibold mt-0.5">
                        Stock: {item.stock} left
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setRestockProduct(item);
                      setRestockQty("");
                    }}
                    className="text-[10px] uppercase bg-charcoal text-background hover:bg-gold hover:text-charcoal px-2.5 py-1.5 tracking-wider rounded-sm shrink-0 transition-colors cursor-pointer"
                  >
                    Restock
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </aside>

      {/* QUICK RESTOCK MODAL */}
      {restockProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/50 backdrop-blur-sm p-5 animate-in fade-in duration-200">
          <div className="bg-white border border-border w-full max-w-sm p-6 shadow-xl animate-in zoom-in-95 duration-200">
            <div className="flex justify-between items-start border-b border-border pb-3 mb-4">
              <h3 className="font-serif text-lg text-charcoal">Quick Restock</h3>
              <button
                onClick={() => setRestockProduct(null)}
                className="text-muted-foreground hover:text-charcoal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleQuickRestockSubmit} className="space-y-4">
              <div>
                <p className="text-xs uppercase tracking-widest text-muted-foreground">Product</p>
                <p className="text-sm font-serif font-semibold text-charcoal mt-1">
                  {restockProduct.name} ({restockProduct.sku})
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Current stock level: <strong className="text-charcoal">{restockProduct.stock}</strong>
                </p>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-widest text-charcoal mb-2">
                  Quantity to Add
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  value={restockQty}
                  onChange={(e) => setRestockQty(e.target.value)}
                  placeholder="e.g. 10"
                  className="w-full bg-[#F8F5F0] border border-transparent focus:border-gold focus:bg-white px-3 py-2 text-sm focus:outline-none transition-all"
                  autoFocus
                />
              </div>

              <div className="flex gap-3 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setRestockProduct(null)}
                  className="border border-border text-charcoal hover:bg-[#F8F5F0] px-4 py-2 text-xs uppercase tracking-widest transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-charcoal text-background hover:bg-gold hover:text-charcoal px-5 py-2 text-xs uppercase tracking-widest transition-colors cursor-pointer"
                >
                  Save Stock
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

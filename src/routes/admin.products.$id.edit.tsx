import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, useEffect, useRef, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";
import { ArrowLeft, Upload, X, GripVertical, Trash2, Calendar, Clock } from "lucide-react";

export const Route = createFileRoute("/admin/products/$id/edit")({
  component: AdminEditProductPage,
});

const CATEGORIES = ["Rings", "Necklaces", "Bracelets", "Earrings", "Pendants"] as const;
const PURITIES = ["925 Sterling", "999 Fine Silver"] as const;
const SIZE_OPTIONS = ["XS", "S", "M", "L", "XL", "N/A", "One size", "6", "7", "8", "9", "10", "16 in", "18 in", "20 in"] as const;

function AdminEditProductPage() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [category, setCategory] = useState("");
  const [price, setPrice] = useState("");
  const [costPrice, setCostPrice] = useState("");
  const [purity, setPurity] = useState("");
  const [sizes, setSizes] = useState<Set<string>>(new Set());
  const [stock, setStock] = useState("");
  const [description, setDescription] = useState("");
  const [featured, setFeatured] = useState(false);
  const [sku, setSku] = useState("");
  const [createdAt, setCreatedAt] = useState("");
  const [lastUpdated, setLastUpdated] = useState("");

  // Existing images from DB (URLs)
  const [existingImages, setExistingImages] = useState<string[]>([]);
  // Newly added files (not yet uploaded)
  const [newImageFiles, setNewImageFiles] = useState<{ file: File; preview: string; id: string }[]>([]);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Drag state
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const dragItemRef = useRef<number | null>(null);

  // Load product data
  useEffect(() => {
    async function fetchProduct() {
      try {
        setLoading(true);
        const { data, error } = await supabase
          .from("products")
          .select("*")
          .eq("id", id)
          .maybeSingle();

        if (error) throw error;
        if (!data) {
          toast.error("Product not found.");
          navigate({ to: "/admin/products" });
          return;
        }

        setName(data.name || "");
        setSlug(data.slug || "");
        setCategory(data.category || "");
        setPrice(String(data.price || ""));
        setCostPrice(data.cost_price ? String(data.cost_price) : "");
        setPurity(data.purity || "");
        setSizes(new Set(data.sizes || []));
        setStock(String(data.stock ?? ""));
        setDescription(data.description || "");
        setFeatured(data.featured ?? false);
        setSku(data.sku || "");
        setCreatedAt(data.created_at || "");
        setLastUpdated(data.last_updated || "");
        setExistingImages(data.images || []);
      } catch (err: any) {
        console.error(err);
        toast.error(err.message || "Failed to load product.");
      } finally {
        setLoading(false);
      }
    }

    fetchProduct();
  }, [id, navigate]);

  // Toggle size selection
  const toggleSize = (size: string) => {
    const next = new Set(sizes);
    if (next.has(size)) {
      next.delete(size);
    } else {
      next.add(size);
    }
    setSizes(next);
  };

  // File selection
  const handleFileSelect = (files: FileList | null) => {
    if (!files) return;
    const totalCurrent = existingImages.length + newImageFiles.length;
    const maxImages = 5;
    const allowedCount = maxImages - totalCurrent;

    if (allowedCount <= 0) {
      toast.error("Maximum 5 images allowed.");
      return;
    }

    const newFiles: typeof newImageFiles = [];
    for (let i = 0; i < Math.min(files.length, allowedCount); i++) {
      const file = files[i];
      if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
        toast.error(`"${file.name}" is not a supported format.`);
        continue;
      }
      if (file.size > 5 * 1024 * 1024) {
        toast.error(`"${file.name}" exceeds the 5MB size limit.`);
        continue;
      }
      newFiles.push({
        file,
        preview: URL.createObjectURL(file),
        id: `${Date.now()}-${i}-${Math.random().toString(36).slice(2)}`,
      });
    }
    if (files.length > allowedCount) {
      toast.warning(`Only ${allowedCount} more image(s) can be added.`);
    }
    setNewImageFiles((prev) => [...prev, ...newFiles]);
  };

  // Remove an existing image
  const removeExistingImage = (url: string) => {
    setExistingImages((prev) => prev.filter((u) => u !== url));
  };

  // Remove a new image
  const removeNewImage = (imgId: string) => {
    setNewImageFiles((prev) => {
      const found = prev.find((img) => img.id === imgId);
      if (found) URL.revokeObjectURL(found.preview);
      return prev.filter((img) => img.id !== imgId);
    });
  };

  // All images combined for display (existing URLs + new previews)
  const allImages = [
    ...existingImages.map((url, i) => ({ type: "existing" as const, url, id: `existing-${i}` })),
    ...newImageFiles.map((f) => ({ type: "new" as const, url: f.preview, id: f.id })),
  ];

  // Drag & drop reorder
  const handleDragStart = (index: number) => {
    dragItemRef.current = index;
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    setDragOverIndex(index);
  };

  const handleDrop = (e: React.DragEvent, dropIndex: number) => {
    e.preventDefault();
    const dragIndex = dragItemRef.current;
    if (dragIndex === null || dragIndex === dropIndex) {
      setDragOverIndex(null);
      return;
    }

    // Reorder combined images
    const combined = [...allImages];
    const [removed] = combined.splice(dragIndex, 1);
    combined.splice(dropIndex, 0, removed);

    // Split back into existing and new
    const newExisting: string[] = [];
    const newNew: typeof newImageFiles = [];
    for (const item of combined) {
      if (item.type === "existing") {
        const origUrl = existingImages.find((_, i) => `existing-${i}` === item.id) ||
          existingImages[parseInt(item.id.replace("existing-", ""), 10)];
        if (origUrl) newExisting.push(origUrl);
      } else {
        const origFile = newImageFiles.find((f) => f.id === item.id);
        if (origFile) newNew.push(origFile);
      }
    }
    setExistingImages(newExisting);
    setNewImageFiles(newNew);
    setDragOverIndex(null);
    dragItemRef.current = null;
  };

  // Drop zone
  const handleDropZone = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      handleFileSelect(e.dataTransfer.files);
    },
    [existingImages.length, newImageFiles.length]
  );

  const handleDragOverZone = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  // Upload new images to Supabase Storage
  const uploadNewImages = async (): Promise<string[]> => {
    const urls: string[] = [];
    for (const img of newImageFiles) {
      const ext = img.file.name.split(".").pop() || "jpg";
      const fileName = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
      const filePath = `products/${fileName}`;

      const { error } = await supabase.storage
        .from("product-images")
        .upload(filePath, img.file, { contentType: img.file.type });

      if (error) throw new Error(`Failed to upload "${img.file.name}": ${error.message}`);

      const { data: urlData } = supabase.storage.from("product-images").getPublicUrl(filePath);
      urls.push(urlData.publicUrl);
    }
    return urls;
  };

  // Save updated product
  const handleUpdate = async () => {
    if (!name.trim()) { toast.error("Product name is required."); return; }
    if (!category) { toast.error("Please select a category."); return; }
    if (!price || isNaN(Number(price)) || Number(price) <= 0) { toast.error("Please enter a valid price."); return; }
    if (!purity) { toast.error("Please select metal purity."); return; }

    setSubmitting(true);
    try {
      let uploadedUrls: string[] = [];
      if (newImageFiles.length > 0) {
        setUploading(true);
        uploadedUrls = await uploadNewImages();
        setUploading(false);
      }

      const allFinalImages = [...existingImages, ...uploadedUrls];

      const updateData = {
        name: name.trim(),
        slug: slug.trim(),
        category,
        price: parseInt(price, 10),
        cost_price: costPrice ? parseInt(costPrice, 10) : null,
        purity,
        sizes: Array.from(sizes),
        stock: parseInt(stock, 10) || 0,
        description: description.trim(),
        featured,
        images: allFinalImages,
        last_updated: new Date().toISOString(),
      };

      const { error } = await supabase
        .from("products")
        .update(updateData)
        .eq("id", id);

      if (error) throw error;

      toast.success("Product updated successfully!");
      navigate({ to: "/admin/products" });
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Failed to update product.");
    } finally {
      setSubmitting(false);
      setUploading(false);
    }
  };

  // Delete product
  const handleDelete = async () => {
    if (!window.confirm(`Are you sure you want to permanently delete "${name}"? This action cannot be undone.`)) return;

    try {
      const { error } = await supabase.from("products").delete().eq("id", id);
      if (error) throw error;

      toast.success(`"${name}" deleted successfully.`);
      navigate({ to: "/admin/products" });
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Failed to delete product.");
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto space-y-8 animate-pulse">
        <div className="h-10 bg-charcoal/10 rounded w-1/3" />
        <div className="grid gap-8 md:grid-cols-[1fr_340px]">
          <div className="space-y-6">
            <div className="h-64 bg-white border border-border rounded-sm" />
            <div className="h-48 bg-white border border-border rounded-sm" />
          </div>
          <div className="space-y-6">
            <div className="h-96 bg-white border border-border rounded-sm" />
          </div>
        </div>
      </div>
    );
  }

  const formatDate = (dateStr: string) => {
    if (!dateStr) return "—";
    return new Date(dateStr).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link
            to="/admin/products"
            className="p-2 border border-border rounded-sm hover:border-gold hover:text-gold transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">Edit existing piece</p>
            <h1 className="font-serif text-3xl text-charcoal mt-1">Edit Product</h1>
          </div>
        </div>
        <button
          onClick={handleDelete}
          className="inline-flex items-center gap-2 border border-destructive text-destructive px-4 py-2 text-xs uppercase tracking-widest hover:bg-destructive hover:text-background transition-colors cursor-pointer self-start sm:self-auto"
        >
          <Trash2 className="h-4 w-4" /> Delete Product
        </button>
      </div>

      {/* FORM */}
      <div className="grid gap-8 md:grid-cols-[1fr_340px]">
        {/* LEFT COLUMN */}
        <div className="space-y-6">
          <div className="bg-white border border-border p-6 space-y-5 shadow-sm">
            <div>
              <label className="block text-xs uppercase tracking-widest text-charcoal mb-2">
                Product Name <span className="text-destructive">*</span>
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-[#F8F5F0] border border-transparent focus:border-gold focus:bg-white px-4 py-3 text-sm focus:outline-none transition-all"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-widest text-charcoal mb-2">
                URL Slug
              </label>
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground shrink-0">/shop/</span>
                <input
                  type="text"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  className="flex-1 bg-[#F8F5F0] border border-transparent focus:border-gold focus:bg-white px-3 py-2 text-sm focus:outline-none transition-all font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-widest text-charcoal mb-2">
                Product Description
              </label>
              <textarea
                rows={5}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full bg-[#F8F5F0] border border-transparent focus:border-gold focus:bg-white px-4 py-3 text-sm focus:outline-none transition-all resize-none"
              />
            </div>
          </div>

          {/* IMAGE MANAGEMENT */}
          <div className="bg-white border border-border p-6 space-y-4 shadow-sm">
            <label className="block text-xs uppercase tracking-widest text-charcoal">
              Product Images <span className="text-muted-foreground">(Up to 5 · JPG, PNG, WEBP · Max 5MB each)</span>
            </label>

            {/* DROP ZONE */}
            <div
              onDrop={handleDropZone}
              onDragOver={handleDragOverZone}
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-charcoal/15 hover:border-gold rounded-sm p-6 flex flex-col items-center justify-center cursor-pointer transition-colors group"
            >
              <Upload className="h-6 w-6 text-muted-foreground group-hover:text-gold transition-colors" />
              <p className="mt-2 text-sm text-muted-foreground group-hover:text-charcoal transition-colors">
                Drag & drop or <span className="underline text-charcoal group-hover:text-gold">browse</span>
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {allImages.length}/5 images
              </p>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              className="hidden"
              onChange={(e) => handleFileSelect(e.target.files)}
            />

            {/* IMAGE PREVIEWS */}
            {allImages.length > 0 && (
              <div className="space-y-2">
                <p className="text-[10px] uppercase tracking-widest text-muted-foreground">
                  Drag to reorder · First image = main product image
                </p>
                <div className="flex flex-wrap gap-3">
                  {allImages.map((img, index) => (
                    <div
                      key={img.id}
                      draggable
                      onDragStart={() => handleDragStart(index)}
                      onDragOver={(e) => handleDragOver(e, index)}
                      onDrop={(e) => handleDrop(e, index)}
                      className={`relative w-24 h-24 border overflow-hidden group cursor-grab active:cursor-grabbing transition-all ${
                        dragOverIndex === index
                          ? "border-gold border-2 scale-105"
                          : index === 0
                          ? "border-gold border-2"
                          : "border-border"
                      }`}
                    >
                      <img src={img.url} alt="" className="w-full h-full object-cover" />
                      {index === 0 && (
                        <span className="absolute bottom-0 left-0 right-0 bg-gold text-charcoal text-[8px] text-center py-0.5 uppercase tracking-widest font-bold">
                          Main
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (img.type === "existing") {
                            removeExistingImage(
                              existingImages[parseInt(img.id.replace("existing-", ""), 10)]
                            );
                          } else {
                            removeNewImage(img.id);
                          }
                        }}
                        className="absolute top-1 right-1 bg-charcoal/80 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-destructive"
                      >
                        <X className="h-3 w-3" />
                      </button>
                      <GripVertical className="absolute top-1 left-1 h-4 w-4 text-white/80 opacity-0 group-hover:opacity-100 transition-opacity drop-shadow" />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN */}
        <div className="space-y-6">
          <div className="bg-white border border-border p-6 space-y-5 shadow-sm">
            <div>
              <label className="block text-xs uppercase tracking-widest text-charcoal mb-2">
                Category <span className="text-destructive">*</span>
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-[#F8F5F0] border border-transparent focus:border-gold focus:bg-white px-3 py-3 text-sm focus:outline-none transition-all"
              >
                <option value="">Select category</option>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-widest text-charcoal mb-2">
                Metal Purity <span className="text-destructive">*</span>
              </label>
              <select
                value={purity}
                onChange={(e) => setPurity(e.target.value)}
                className="w-full bg-[#F8F5F0] border border-transparent focus:border-gold focus:bg-white px-3 py-3 text-sm focus:outline-none transition-all"
              >
                <option value="">Select purity</option>
                {PURITIES.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs uppercase tracking-widest text-charcoal mb-2">
                  Price ₹ <span className="text-destructive">*</span>
                </label>
                <input
                  type="number"
                  min="0"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="w-full bg-[#F8F5F0] border border-transparent focus:border-gold focus:bg-white px-3 py-3 text-sm focus:outline-none transition-all"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-widest text-charcoal mb-2">
                  Cost Price ₹
                </label>
                <input
                  type="number"
                  min="0"
                  value={costPrice}
                  onChange={(e) => setCostPrice(e.target.value)}
                  className="w-full bg-[#F8F5F0] border border-transparent focus:border-gold focus:bg-white px-3 py-3 text-sm focus:outline-none transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-widest text-charcoal mb-2">
                Stock Quantity
              </label>
              <input
                type="number"
                min="0"
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                className="w-full bg-[#F8F5F0] border border-transparent focus:border-gold focus:bg-white px-3 py-3 text-sm focus:outline-none transition-all"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-widest text-charcoal mb-2">
                Available Sizes
              </label>
              <div className="flex flex-wrap gap-2">
                {SIZE_OPTIONS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => toggleSize(s)}
                    className={`px-3 py-1.5 text-xs border transition-colors cursor-pointer ${
                      sizes.has(s)
                        ? "bg-charcoal text-background border-charcoal"
                        : "bg-transparent text-charcoal border-charcoal/20 hover:border-gold"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-white border border-border p-6 space-y-5 shadow-sm">
            <div>
              <label className="block text-xs uppercase tracking-widest text-charcoal mb-2">
                SKU <span className="text-muted-foreground">(non-editable)</span>
              </label>
              <input
                type="text"
                value={sku}
                readOnly
                className="w-full bg-charcoal/5 border border-charcoal/10 px-3 py-3 text-sm font-mono text-charcoal/70 cursor-not-allowed"
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-widest text-charcoal">Featured Product</p>
                <p className="text-[10px] text-muted-foreground mt-0.5">Shows in homepage bestsellers</p>
              </div>
              <label className="inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={featured}
                  onChange={(e) => setFeatured(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="relative w-11 h-6 bg-charcoal/15 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-charcoal/30 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-gold"></div>
              </label>
            </div>

            {/* Dates info */}
            <div className="border-t border-border pt-4 space-y-2">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Calendar className="h-3.5 w-3.5" />
                <span>Created: {formatDate(createdAt)}</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Clock className="h-3.5 w-3.5" />
                <span>Last updated: {formatDate(lastUpdated)}</span>
              </div>
            </div>
          </div>

          {/* ACTION BUTTONS */}
          <div className="space-y-3">
            <button
              onClick={handleUpdate}
              disabled={submitting}
              className="w-full bg-charcoal text-background py-4 text-xs uppercase tracking-widest hover:bg-gold hover:text-charcoal transition-colors duration-200 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
            >
              {uploading ? "Uploading images..." : submitting ? "Saving..." : "Update Product"}
            </button>
            <Link
              to="/admin/products"
              className="w-full block text-center border border-border text-muted-foreground py-3 text-xs uppercase tracking-widest hover:border-charcoal hover:text-charcoal transition-colors"
            >
              Cancel
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

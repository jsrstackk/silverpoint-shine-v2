import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, useRef, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";
import { ArrowLeft, Upload, X, GripVertical, Image as ImageIcon, Wand2, Loader2 } from "lucide-react";
import { removeBackground as imglyRemoveBackground } from "@imgly/background-removal";

export const Route = createFileRoute("/admin/products/new")({
  component: AdminNewProductPage,
});

const CATEGORIES = ["Rings", "Necklaces", "Bracelets", "Earrings", "Pendants"] as const;
const PURITIES = ["925 Sterling", "999 Fine Silver"] as const;
const SIZE_OPTIONS = ["XS", "S", "M", "L", "XL", "N/A", "One size", "6", "7", "8", "9", "10", "16 in", "18 in", "20 in"] as const;

const CAT_INITIALS: Record<string, string> = {
  Rings: "RG",
  Necklaces: "NC",
  Bracelets: "BR",
  Earrings: "ER",
  Pendants: "PD",
};

function generateSKU(category: string) {
  const initials = CAT_INITIALS[category] || category.slice(0, 2).toUpperCase();
  const rand = String(Math.floor(Math.random() * 10000)).padStart(4, "0");
  return `SP-${initials}-${rand}`;
}

function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .trim();
}

function AdminNewProductPage() {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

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

  // Image upload state
  const [imageFiles, setImageFiles] = useState<{ file: File; preview: string; id: string }[]>([]);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [processingImageId, setProcessingImageId] = useState<string | null>(null);

  // Drag state for images
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const dragItemRef = useRef<number | null>(null);

  // Auto-generate slug from name
  const handleNameChange = (val: string) => {
    setName(val);
    setSlug(slugify(val));
  };

  // Auto-generate SKU when category changes
  const handleCategoryChange = (val: string) => {
    setCategory(val);
    setSku(generateSKU(val));
  };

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

  // Handle file selection
  const handleFileSelect = (files: FileList | null) => {
    if (!files) return;

    const maxImages = 5;
    const currentCount = imageFiles.length;
    const allowedCount = maxImages - currentCount;

    if (allowedCount <= 0) {
      toast.error("Maximum 5 images allowed.");
      return;
    }

    const newFiles: typeof imageFiles = [];

    for (let i = 0; i < Math.min(files.length, allowedCount); i++) {
      const file = files[i];

      // Validate file type
      if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
        toast.error(`"${file.name}" is not a supported format. Use JPG, PNG, or WEBP.`);
        continue;
      }

      // Validate file size (5MB max)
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

    setImageFiles((prev) => [...prev, ...newFiles]);
  };

  // Remove an image
  const removeImage = (id: string) => {
    setImageFiles((prev) => {
      const found = prev.find((img) => img.id === id);
      if (found) URL.revokeObjectURL(found.preview);
      return prev.filter((img) => img.id !== id);
    });
  };

  // Standardize image background using free local WASM
  const handleRemoveBackground = async (id: string, file: File) => {
    setProcessingImageId(id);
    const startTime = Date.now();
    try {
      toast.info("Standardizing image... this may take a few seconds.");
      
      const imageBlob = await imglyRemoveBackground(file);
      
      // We want to add our standard background color behind it (#F8F5F0)
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      const img = new Image();
      img.src = URL.createObjectURL(imageBlob);
      
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
      });
      
      canvas.width = img.width;
      canvas.height = img.height;
      
      if (ctx) {
        // Fill standard background
        ctx.fillStyle = "#F8F5F0";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        // Draw the transparent image on top
        ctx.drawImage(img, 0, 0);
      }
      
      canvas.toBlob(async (blob) => {
        if (!blob) throw new Error("Canvas conversion failed");
        
        const newFile = new File([blob], file.name.replace(/\.[^/.]+$/, ".jpg"), { type: "image/jpeg" });
        const newPreview = URL.createObjectURL(newFile);
        
        setImageFiles((prev) => {
          // Revoke old preview
          const old = prev.find(p => p.id === id);
          if (old) URL.revokeObjectURL(old.preview);
          
          return prev.map((imgItem) => 
            imgItem.id === id 
              ? { ...imgItem, file: newFile, preview: newPreview } 
              : imgItem
          );
        });
        
        toast.success("Image standardized with brand background!");
        
        // Log to database asynchronously
        try {
          await supabase.from("image_processing_log").insert({
            status: "success",
            processing_time_seconds: (Date.now() - startTime) / 1000,
            steps_completed: ["background_removal", "solid_background_applied"]
          });
        } catch (e) {
          console.warn("Could not log image processing", e);
        }
        
      }, "image/jpeg", 0.95);
      
    } catch (err: any) {
      console.error(err);
      toast.error("Failed to process image: " + err.message);
      
      try {
        await supabase.from("image_processing_log").insert({
          status: "error",
          error_message: err.message,
          processing_time_seconds: (Date.now() - startTime) / 1000
        });
      } catch (e) {}
    } finally {
      setProcessingImageId(null);
    }
  };

  // Drag & drop reorder handlers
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

    setImageFiles((prev) => {
      const next = [...prev];
      const [removed] = next.splice(dragIndex, 1);
      next.splice(dropIndex, 0, removed);
      return next;
    });
    setDragOverIndex(null);
    dragItemRef.current = null;
  };

  // Drop zone handler
  const handleDropZone = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      handleFileSelect(e.dataTransfer.files);
    },
    [imageFiles.length]
  );

  const handleDragOverZone = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  // Upload images to Supabase storage and return URLs
  const uploadImages = async (): Promise<string[]> => {
    const urls: string[] = [];

    for (const img of imageFiles) {
      const ext = img.file.name.split(".").pop() || "jpg";
      const fileName = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
      const filePath = `products/${fileName}`;

      const { error } = await supabase.storage
        .from("product-images")
        .upload(filePath, img.file, { contentType: img.file.type });

      if (error) {
        console.error("Upload error:", error);
        throw new Error(`Failed to upload "${img.file.name}": ${error.message}`);
      }

      const { data: urlData } = supabase.storage
        .from("product-images")
        .getPublicUrl(filePath);

      urls.push(urlData.publicUrl);
    }

    return urls;
  };

  // Save product
  const handleSave = async (asDraft: boolean) => {
    // Validate required fields
    if (!name.trim()) {
      toast.error("Product name is required.");
      return;
    }
    if (!category) {
      toast.error("Please select a category.");
      return;
    }
    if (!price || isNaN(Number(price)) || Number(price) <= 0) {
      toast.error("Please enter a valid price.");
      return;
    }
    if (!purity) {
      toast.error("Please select metal purity.");
      return;
    }
    if (!asDraft && (!stock || isNaN(Number(stock)) || Number(stock) < 0)) {
      toast.error("Please enter a valid stock quantity.");
      return;
    }

    setSubmitting(true);
    try {
      // Upload images if any
      let imageUrls: string[] = [];
      if (imageFiles.length > 0) {
        setUploading(true);
        imageUrls = await uploadImages();
        setUploading(false);
      }

      const productData = {
        name: name.trim(),
        slug: slug.trim() || slugify(name),
        category,
        price: parseInt(price, 10),
        cost_price: costPrice ? parseInt(costPrice, 10) : null,
        purity,
        sizes: Array.from(sizes),
        stock: asDraft ? 0 : parseInt(stock, 10) || 0,
        description: description.trim(),
        featured: asDraft ? false : featured,
        sku,
        images: imageUrls,
      };

      const { error } = await supabase.from("products").insert([productData]);

      if (error) throw error;

      toast.success(asDraft ? "Product saved as draft." : "Product added successfully!");
      navigate({ to: "/admin/products" });
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Failed to save product.");
    } finally {
      setSubmitting(false);
      setUploading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* HEADER */}
      <div className="flex items-center gap-4">
        <Link
          to="/admin/products"
          className="p-2 border border-border rounded-sm hover:border-gold hover:text-gold transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">Create a new piece</p>
          <h1 className="font-serif text-3xl text-charcoal mt-1">Add Product</h1>
        </div>
      </div>

      {/* FORM */}
      <div className="grid gap-8 md:grid-cols-[1fr_340px]">
        {/* LEFT COLUMN — Main fields */}
        <div className="space-y-6">
          {/* Product Name */}
          <div className="bg-white border border-border p-6 space-y-5 shadow-sm">
            <div>
              <label className="block text-xs uppercase tracking-widest text-charcoal mb-2">
                Product Name <span className="text-destructive">*</span>
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => handleNameChange(e.target.value)}
                placeholder="e.g. Kashmiri Chinar Ring"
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
                  placeholder="kashmiri-chinar-ring"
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
                placeholder="Describe the product — materials, inspiration, craftsmanship..."
                className="w-full bg-[#F8F5F0] border border-transparent focus:border-gold focus:bg-white px-4 py-3 text-sm focus:outline-none transition-all resize-none"
              />
            </div>
          </div>

          {/* IMAGE UPLOAD */}
          <div className="bg-white border border-border p-6 space-y-4 shadow-sm">
            <label className="block text-xs uppercase tracking-widest text-charcoal">
              Product Images <span className="text-muted-foreground">(Up to 5 · JPG, PNG, WEBP · Max 5MB each)</span>
            </label>

            {/* DROP ZONE */}
            <div
              onDrop={handleDropZone}
              onDragOver={handleDragOverZone}
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-charcoal/15 hover:border-gold rounded-sm p-8 flex flex-col items-center justify-center cursor-pointer transition-colors group"
            >
              <Upload className="h-8 w-8 text-muted-foreground group-hover:text-gold transition-colors" />
              <p className="mt-3 text-sm text-muted-foreground group-hover:text-charcoal transition-colors">
                Drag & drop images here, or <span className="underline text-charcoal group-hover:text-gold">browse</span>
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {imageFiles.length}/5 images uploaded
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

            {/* IMAGE PREVIEWS — Drag to reorder */}
            {imageFiles.length > 0 && (
              <div className="space-y-2">
                <p className="text-[10px] uppercase tracking-widest text-muted-foreground">
                  Drag to reorder · First image = main product image
                </p>
                <div className="flex flex-wrap gap-3">
                  {imageFiles.map((img, index) => (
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
                      <img
                        src={img.preview}
                        alt=""
                        className="w-full h-full object-cover"
                      />
                      {index === 0 && (
                        <span className="absolute bottom-0 left-0 right-0 bg-gold text-charcoal text-[8px] text-center py-0.5 uppercase tracking-widest font-bold z-10">
                          Main
                        </span>
                      )}
                      
                      {processingImageId === img.id && (
                        <div className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center z-20">
                          <Loader2 className="w-5 h-5 text-white animate-spin mb-1" />
                          <span className="text-[8px] text-white font-medium uppercase tracking-widest">Processing</span>
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRemoveBackground(img.id, img.file);
                        }}
                        disabled={processingImageId !== null}
                        title="Standardize Background (Magic Remove)"
                        className="absolute bottom-1 right-1 bg-charcoal/80 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-gold hover:text-charcoal z-10 disabled:opacity-0"
                      >
                        <Wand2 className="h-3 w-3" />
                      </button>
                      
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          removeImage(img.id);
                        }}
                        className="absolute top-1 right-1 bg-charcoal/80 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-destructive z-10"
                      >
                        <X className="h-3 w-3" />
                      </button>
                      <GripVertical className="absolute top-1 left-1 h-4 w-4 text-white/80 opacity-0 group-hover:opacity-100 transition-opacity drop-shadow z-10" />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN — Category, price, sizes, etc. */}
        <div className="space-y-6">
          <div className="bg-white border border-border p-6 space-y-5 shadow-sm">
            <div>
              <label className="block text-xs uppercase tracking-widest text-charcoal mb-2">
                Category <span className="text-destructive">*</span>
              </label>
              <select
                value={category}
                onChange={(e) => handleCategoryChange(e.target.value)}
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
                  placeholder="1450"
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
                  placeholder="800"
                  className="w-full bg-[#F8F5F0] border border-transparent focus:border-gold focus:bg-white px-3 py-3 text-sm focus:outline-none transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-widest text-charcoal mb-2">
                Stock Quantity <span className="text-destructive">*</span>
              </label>
              <input
                type="number"
                min="0"
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                placeholder="12"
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
                Auto-generated SKU
              </label>
              <input
                type="text"
                value={sku}
                readOnly
                className="w-full bg-charcoal/5 border border-charcoal/10 px-3 py-3 text-sm font-mono text-charcoal/70 cursor-not-allowed"
              />
              <p className="text-[10px] text-muted-foreground mt-1">Generated when category is selected</p>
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
          </div>

          {/* ACTION BUTTONS */}
          <div className="space-y-3">
            <button
              onClick={() => handleSave(false)}
              disabled={submitting}
              className="w-full bg-charcoal text-background py-4 text-xs uppercase tracking-widest hover:bg-gold hover:text-charcoal transition-colors duration-200 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
            >
              {uploading ? "Uploading images..." : submitting ? "Saving..." : "Save Product"}
            </button>
            <button
              onClick={() => handleSave(true)}
              disabled={submitting}
              className="w-full border border-charcoal text-charcoal py-3 text-xs uppercase tracking-widest hover:bg-charcoal hover:text-background transition-colors duration-200 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
            >
              Save as Draft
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

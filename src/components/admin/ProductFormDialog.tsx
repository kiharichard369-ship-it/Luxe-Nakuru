import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Loader2, Upload, X, Check, ChevronDown } from "lucide-react";
import { categories } from "@/config/categories";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

// Common boutique size presets — admins can mix & match. Free-typed sizes from
// existing products are merged in so editing legacy data doesn't lose values.
const SIZE_PRESETS: Record<string, string[]> = {
  Apparel: ["XS", "S", "M", "L", "XL", "XXL"],
  Numeric: ["34", "36", "38", "40", "42", "44", "46"],
  Shoes: ["36", "37", "38", "39", "40", "41", "42", "43"],
  Other: ["One Size"],
};

const ALL_PRESET_SIZES = Array.from(
  new Set(Object.values(SIZE_PRESETS).flat())
);

interface Props {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  product: any | null;
  onSaved: () => void;
}

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const ProductFormDialog = ({ open, onOpenChange, product, onSaved }: Props) => {
  const [form, setForm] = useState({
    name: "",
    description: "",
    price: 0,
    stock: 0,
    collection: "",
    tags: "",
    sizes: [] as string[],
    images: [] as string[],
    is_active: true,
    is_new_arrival: false,
  });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [sizesOpen, setSizesOpen] = useState(false);

  useEffect(() => {
    if (product) {
      setForm({
        name: product.name,
        description: product.description ?? "",
        price: Number(product.price),
        stock: product.stock,
        collection: product.collection ?? "",
        tags: (product.tags ?? []).join(", "),
        sizes: product.sizes ?? [],
        images: product.images ?? [],
        is_active: product.is_active,
        is_new_arrival: product.is_new_arrival,
      });
    } else {
      setForm({ name: "", description: "", price: 0, stock: 0, collection: "", tags: "", sizes: [], images: [], is_active: true, is_new_arrival: false });
    }
  }, [product, open]);

  const upload = async (files: FileList) => {
    setUploading(true);
    const uploaded: string[] = [];
    for (const file of Array.from(files)) {
      const ext = file.name.split(".").pop();
      const path = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
      const { error } = await supabase.storage.from("product-images").upload(path, file);
      if (error) {
        toast.error(error.message);
        continue;
      }
      const { data } = supabase.storage.from("product-images").getPublicUrl(path);
      uploaded.push(data.publicUrl);
    }
    setForm((f) => ({ ...f, images: [...f.images, ...uploaded] }));
    setUploading(false);
  };

  const save = async () => {
    if (!form.name || form.price <= 0) {
      toast.error("Name and price required");
      return;
    }
    setSaving(true);
    const payload = {
      name: form.name,
      slug: slugify(form.name),
      description: form.description,
      price: form.price,
      stock: form.stock,
      collection: form.collection || null,
      tags: form.tags ? form.tags.split(",").map((t) => t.trim()).filter(Boolean) : [],
      sizes: form.sizes,
      images: form.images,
      is_active: form.is_active,
      is_new_arrival: form.is_new_arrival,
    };
    const { error } = product
      ? await supabase.from("products").update(payload).eq("id", product.id)
      : await supabase.from("products").insert(payload);
    setSaving(false);
    if (error) return toast.error(error.message);
    toast.success(product ? "Updated" : "Created");
    onSaved();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-card border-border">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl gold-gradient-text">
            {product ? "Edit Product" : "New Product"}
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4 pt-2">
          <div>
            <label className="text-xs uppercase tracking-widest text-muted-foreground">Name</label>
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full mt-1 bg-secondary/50 border border-border px-3 py-2 rounded-sm focus:outline-none focus:border-primary" />
          </div>
          <div>
            <label className="text-xs uppercase tracking-widest text-muted-foreground">Description</label>
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} className="w-full mt-1 bg-secondary/50 border border-border px-3 py-2 rounded-sm focus:outline-none focus:border-primary" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs uppercase tracking-widest text-muted-foreground">Price (KSh)</label>
              <input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} className="w-full mt-1 bg-secondary/50 border border-border px-3 py-2 rounded-sm focus:outline-none focus:border-primary" />
            </div>
            <div>
              <label className="text-xs uppercase tracking-widest text-muted-foreground">Stock</label>
              <input type="number" value={form.stock} onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })} className="w-full mt-1 bg-secondary/50 border border-border px-3 py-2 rounded-sm focus:outline-none focus:border-primary" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs uppercase tracking-widest text-muted-foreground">Collection</label>
              <Select
                value={form.collection || "__none__"}
                onValueChange={(v) => setForm({ ...form, collection: v === "__none__" ? "" : v })}
              >
                <SelectTrigger className="w-full mt-1 bg-secondary/50 border-border rounded-sm h-auto py-2 focus:border-primary">
                  <SelectValue placeholder="Select a collection" />
                </SelectTrigger>
                <SelectContent className="bg-card border-border">
                  <SelectItem value="__none__" className="text-muted-foreground">None</SelectItem>
                  {categories.map((c) => (
                    <SelectItem key={c.slug} value={c.slug}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-xs uppercase tracking-widest text-muted-foreground">Sizes</label>
              <Popover open={sizesOpen} onOpenChange={setSizesOpen}>
                <PopoverTrigger asChild>
                  <button
                    type="button"
                    className="w-full mt-1 bg-secondary/50 border border-border px-3 py-2 rounded-sm text-left text-sm flex items-center justify-between gap-2 focus:outline-none focus:border-primary min-h-[40px]"
                  >
                    <span className="flex-1 flex flex-wrap gap-1">
                      {form.sizes.length === 0 ? (
                        <span className="text-muted-foreground">Select sizes</span>
                      ) : (
                        form.sizes.map((s) => (
                          <span
                            key={s}
                            className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] uppercase tracking-widest bg-primary/15 text-primary border border-primary/30 rounded-sm"
                          >
                            {s}
                            <X
                              className="w-3 h-3 cursor-pointer hover:text-foreground"
                              onClick={(e) => {
                                e.stopPropagation();
                                setForm((f) => ({ ...f, sizes: f.sizes.filter((x) => x !== s) }));
                              }}
                            />
                          </span>
                        ))
                      )}
                    </span>
                    <ChevronDown className="w-4 h-4 opacity-50 flex-shrink-0" />
                  </button>
                </PopoverTrigger>
                <PopoverContent className="w-[320px] p-3 bg-card border-border" align="start">
                  <div className="space-y-3">
                    {Object.entries(SIZE_PRESETS).map(([group, sizes]) => (
                      <div key={group}>
                        <p className="text-[10px] uppercase tracking-widest text-muted-foreground mb-1.5">{group}</p>
                        <div className="flex flex-wrap gap-1.5">
                          {sizes.map((s) => {
                            const active = form.sizes.includes(s);
                            return (
                              <button
                                key={`${group}-${s}`}
                                type="button"
                                onClick={() =>
                                  setForm((f) => ({
                                    ...f,
                                    sizes: active ? f.sizes.filter((x) => x !== s) : [...f.sizes, s],
                                  }))
                                }
                                className={`px-2.5 py-1 text-xs uppercase tracking-widest border rounded-sm transition-colors ${
                                  active
                                    ? "bg-primary text-primary-foreground border-primary"
                                    : "border-border text-muted-foreground hover:border-primary/50"
                                }`}
                              >
                                {active && <Check className="w-3 h-3 inline mr-1" />}
                                {s}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                    {form.sizes.filter((s) => !ALL_PRESET_SIZES.includes(s)).length > 0 && (
                      <div>
                        <p className="text-[10px] uppercase tracking-widest text-muted-foreground mb-1.5">Custom</p>
                        <div className="flex flex-wrap gap-1.5">
                          {form.sizes
                            .filter((s) => !ALL_PRESET_SIZES.includes(s))
                            .map((s) => (
                              <span
                                key={s}
                                className="px-2.5 py-1 text-xs uppercase tracking-widest bg-primary text-primary-foreground border border-primary rounded-sm inline-flex items-center gap-1"
                              >
                                {s}
                                <X
                                  className="w-3 h-3 cursor-pointer"
                                  onClick={() =>
                                    setForm((f) => ({ ...f, sizes: f.sizes.filter((x) => x !== s) }))
                                  }
                                />
                              </span>
                            ))}
                        </div>
                      </div>
                    )}
                    <div className="pt-2 border-t border-border">
                      <input
                        type="text"
                        placeholder="Add custom size + Enter"
                        className="w-full bg-secondary/50 border border-border px-2 py-1.5 rounded-sm text-xs focus:outline-none focus:border-primary"
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            const v = e.currentTarget.value.trim();
                            if (v && !form.sizes.includes(v)) {
                              setForm((f) => ({ ...f, sizes: [...f.sizes, v] }));
                            }
                            e.currentTarget.value = "";
                          }
                        }}
                      />
                    </div>
                  </div>
                </PopoverContent>
              </Popover>
            </div>
          </div>
          <div>
            <label className="text-xs uppercase tracking-widest text-muted-foreground">Tags (comma separated)</label>
            <input value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} placeholder="silk, evening, gold" className="w-full mt-1 bg-secondary/50 border border-border px-3 py-2 rounded-sm focus:outline-none focus:border-primary" />
          </div>

          {/* Images */}
          <div>
            <label className="text-xs uppercase tracking-widest text-muted-foreground">Images</label>
            <div className="grid grid-cols-4 gap-2 mt-2">
              {form.images.map((url, i) => (
                <div key={i} className="relative aspect-square border border-border rounded-sm overflow-hidden group">
                  <img src={url} alt="" className="w-full h-full object-cover" />
                  <button
                    onClick={() => setForm({ ...form, images: form.images.filter((_, j) => j !== i) })}
                    className="absolute top-1 right-1 w-5 h-5 rounded-full bg-noir/80 text-foreground flex items-center justify-center opacity-0 group-hover:opacity-100"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
              <label className="aspect-square border border-dashed border-border rounded-sm flex flex-col items-center justify-center cursor-pointer hover:border-primary text-muted-foreground hover:text-primary">
                {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                <span className="text-[9px] uppercase tracking-widest mt-1">Upload</span>
                <input type="file" accept="image/*" multiple className="hidden" onChange={(e) => e.target.files && upload(e.target.files)} />
              </label>
            </div>
          </div>

          <div className="flex gap-6">
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} className="accent-primary" />
              Active
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={form.is_new_arrival} onChange={(e) => setForm({ ...form, is_new_arrival: e.target.checked })} className="accent-primary" />
              New arrival
            </label>
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t border-border">
            <button onClick={() => onOpenChange(false)} className="px-4 py-2 text-xs uppercase tracking-widest text-muted-foreground border border-border rounded-sm">Cancel</button>
            <button onClick={save} disabled={saving} className="px-6 py-2 text-xs uppercase tracking-widest bg-primary text-primary-foreground rounded-sm hover:bg-primary/90 disabled:opacity-50 flex items-center gap-2">
              {saving && <Loader2 className="w-3 h-3 animate-spin" />}
              {product ? "Save changes" : "Create"}
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ProductFormDialog;
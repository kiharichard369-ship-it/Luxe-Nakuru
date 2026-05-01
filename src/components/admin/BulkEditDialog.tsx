import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Loader2, X, Check, ChevronDown } from "lucide-react";
import { categories } from "@/config/categories";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

const SIZE_PRESETS: Record<string, string[]> = {
  Apparel: ["XS", "S", "M", "L", "XL", "XXL"],
  Numeric: ["34", "36", "38", "40", "42", "44", "46"],
  Shoes: ["36", "37", "38", "39", "40", "41", "42", "43"],
  Other: ["One Size"],
};

type SizeMode = "skip" | "replace" | "append";
type CollectionMode = "skip" | "set" | "clear";

interface Props {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  productIds: string[];
  onSaved: () => void;
}

const BulkEditDialog = ({ open, onOpenChange, productIds, onSaved }: Props) => {
  const [collectionMode, setCollectionMode] = useState<CollectionMode>("skip");
  const [collection, setCollection] = useState("");
  const [sizeMode, setSizeMode] = useState<SizeMode>("skip");
  const [sizes, setSizes] = useState<string[]>([]);
  const [sizesOpen, setSizesOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const reset = () => {
    setCollectionMode("skip");
    setCollection("");
    setSizeMode("skip");
    setSizes([]);
  };

  const apply = async () => {
    if (collectionMode === "skip" && sizeMode === "skip") {
      toast.error("Select at least one field to update");
      return;
    }
    if (collectionMode === "set" && !collection) {
      toast.error("Choose a collection");
      return;
    }
    setSaving(true);

    // Collection — same value for all rows, single update.
    if (collectionMode !== "skip") {
      const value = collectionMode === "clear" ? null : collection;
      const { error } = await (supabase.from("products") as any)
        .update({ collection: value })
        .in("id", productIds);
      if (error) {
        setSaving(false);
        return toast.error(error.message);
      }
    }

    // Sizes — replace is one update; append needs per-row merge.
    if (sizeMode === "replace") {
      const { error } = await (supabase.from("products") as any)
        .update({ sizes })
        .in("id", productIds);
      if (error) {
        setSaving(false);
        return toast.error(error.message);
      }
    } else if (sizeMode === "append") {
      const { data: rows, error: readErr } = await supabase
        .from("products")
        .select("id, sizes")
        .in("id", productIds);
      if (readErr) {
        setSaving(false);
        return toast.error(readErr.message);
      }
      for (const r of rows ?? []) {
        const merged = Array.from(new Set([...(r.sizes ?? []), ...sizes]));
        const { error } = await (supabase.from("products") as any)
          .update({ sizes: merged })
          .eq("id", r.id);
        if (error) {
          setSaving(false);
          return toast.error(error.message);
        }
      }
    }

    setSaving(false);
    toast.success(`Updated ${productIds.length} product${productIds.length === 1 ? "" : "s"}`);
    reset();
    onSaved();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) reset(); onOpenChange(v); }}>
      <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto bg-card border-border">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl gold-gradient-text">
            Bulk edit · {productIds.length} selected
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 pt-2">
          {/* Collection */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs uppercase tracking-widest text-muted-foreground">Collection</label>
              <div className="flex gap-1">
                {(["skip", "set", "clear"] as CollectionMode[]).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setCollectionMode(m)}
                    className={`px-2 py-0.5 text-[10px] uppercase tracking-widest border rounded-sm ${
                      collectionMode === m
                        ? "bg-primary text-primary-foreground border-primary"
                        : "border-border text-muted-foreground hover:border-primary/50"
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>
            {collectionMode === "set" && (
              <Select value={collection} onValueChange={setCollection}>
                <SelectTrigger className="bg-secondary/50 border-border rounded-sm">
                  <SelectValue placeholder="Select a collection" />
                </SelectTrigger>
                <SelectContent className="bg-card border-border">
                  {categories.map((c) => (
                    <SelectItem key={c.slug} value={c.slug}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
            {collectionMode === "clear" && (
              <p className="text-xs text-muted-foreground italic">Will remove the collection on all selected products.</p>
            )}
          </div>

          {/* Sizes */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs uppercase tracking-widest text-muted-foreground">Sizes</label>
              <div className="flex gap-1">
                {(["skip", "replace", "append"] as SizeMode[]).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setSizeMode(m)}
                    className={`px-2 py-0.5 text-[10px] uppercase tracking-widest border rounded-sm ${
                      sizeMode === m
                        ? "bg-primary text-primary-foreground border-primary"
                        : "border-border text-muted-foreground hover:border-primary/50"
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>
            {sizeMode !== "skip" && (
              <>
                <p className="text-[11px] text-muted-foreground italic">
                  {sizeMode === "replace"
                    ? "Existing sizes will be overwritten with this set."
                    : "These sizes will be added to existing sizes (no duplicates)."}
                </p>
                <Popover open={sizesOpen} onOpenChange={setSizesOpen}>
                  <PopoverTrigger asChild>
                    <button
                      type="button"
                      className="w-full bg-secondary/50 border border-border px-3 py-2 rounded-sm text-left text-sm flex items-center justify-between gap-2 focus:outline-none focus:border-primary min-h-[40px]"
                    >
                      <span className="flex-1 flex flex-wrap gap-1">
                        {sizes.length === 0 ? (
                          <span className="text-muted-foreground">Select sizes</span>
                        ) : (
                          sizes.map((s) => (
                            <span key={s} className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] uppercase tracking-widest bg-primary/15 text-primary border border-primary/30 rounded-sm">
                              {s}
                              <X
                                className="w-3 h-3 cursor-pointer hover:text-foreground"
                                onClick={(e) => { e.stopPropagation(); setSizes((prev) => prev.filter((x) => x !== s)); }}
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
                      {Object.entries(SIZE_PRESETS).map(([group, presets]) => (
                        <div key={group}>
                          <p className="text-[10px] uppercase tracking-widest text-muted-foreground mb-1.5">{group}</p>
                          <div className="flex flex-wrap gap-1.5">
                            {presets.map((s) => {
                              const active = sizes.includes(s);
                              return (
                                <button
                                  key={`${group}-${s}`}
                                  type="button"
                                  onClick={() => setSizes((prev) => active ? prev.filter((x) => x !== s) : [...prev, s])}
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
                      <div className="pt-2 border-t border-border">
                        <input
                          type="text"
                          placeholder="Add custom size + Enter"
                          className="w-full bg-secondary/50 border border-border px-2 py-1.5 rounded-sm text-xs focus:outline-none focus:border-primary"
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              const v = e.currentTarget.value.trim();
                              if (v && !sizes.includes(v)) setSizes((prev) => [...prev, v]);
                              e.currentTarget.value = "";
                            }
                          }}
                        />
                      </div>
                    </div>
                  </PopoverContent>
                </Popover>
                {sizeMode === "replace" && sizes.length === 0 && (
                  <p className="text-[11px] text-destructive">Replace with empty list will clear sizes on all selected.</p>
                )}
              </>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t border-border">
            <button onClick={() => onOpenChange(false)} className="px-4 py-2 text-xs uppercase tracking-widest text-muted-foreground border border-border rounded-sm">
              Cancel
            </button>
            <button
              onClick={apply}
              disabled={saving}
              className="px-6 py-2 text-xs uppercase tracking-widest bg-primary text-primary-foreground rounded-sm hover:bg-primary/90 disabled:opacity-50 flex items-center gap-2"
            >
              {saving && <Loader2 className="w-3 h-3 animate-spin" />}
              Apply to {productIds.length}
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default BulkEditDialog;
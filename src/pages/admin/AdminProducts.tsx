import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Plus, Edit3, Trash2, Power, CheckSquare, Square, X } from "lucide-react";
import { toast } from "sonner";
import ProductFormDialog from "@/components/admin/ProductFormDialog";
import BulkEditDialog from "@/components/admin/BulkEditDialog";

const AdminProducts = () => {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<any | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [bulkMode, setBulkMode] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [bulkOpen, setBulkOpen] = useState(false);

  const fetchProducts = async () => {
    const { data } = await supabase.from("products").select("*").order("created_at", { ascending: false });
    setProducts(data ?? []);
    setLoading(false);
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const toggleActive = async (p: any) => {
    await (supabase.from("products") as any).update({ is_active: !p.is_active }).eq("id", p.id);
    toast.success(p.is_active ? "Archived" : "Activated");
    fetchProducts();
  };

  const remove = async (p: any) => {
    if (!confirm(`Delete "${p.name}"? This cannot be undone.`)) return;
    await supabase.from("products").delete().eq("id", p.id);
    toast.success("Deleted");
    fetchProducts();
  };

  const toggleSelect = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectAll = () => {
    if (selected.size === products.length) setSelected(new Set());
    else setSelected(new Set(products.map((p) => p.id)));
  };

  const exitBulkMode = () => {
    setBulkMode(false);
    setSelected(new Set());
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="font-display text-3xl md:text-4xl gold-gradient-text">Products</h1>
          <div className="h-px gold-gradient w-16 mt-2" />
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {bulkMode ? (
            <>
              <button
                onClick={toggleSelectAll}
                className="flex items-center gap-2 px-4 py-2.5 text-xs uppercase tracking-widest border border-border text-muted-foreground rounded-sm hover:border-primary/50"
              >
                {selected.size === products.length && products.length > 0 ? (
                  <CheckSquare className="w-4 h-4" />
                ) : (
                  <Square className="w-4 h-4" />
                )}
                {selected.size === products.length && products.length > 0 ? "Clear all" : "Select all"}
              </button>
              <button
                onClick={exitBulkMode}
                className="flex items-center gap-2 px-4 py-2.5 text-xs uppercase tracking-widest border border-border text-muted-foreground rounded-sm hover:border-primary/50"
              >
                <X className="w-4 h-4" /> Exit
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => setBulkMode(true)}
                className="flex items-center gap-2 px-4 py-2.5 text-xs uppercase tracking-widest border border-border text-muted-foreground rounded-sm hover:border-primary/50"
              >
                <CheckSquare className="w-4 h-4" /> Bulk edit
              </button>
              <button
                onClick={() => { setEditing(null); setDialogOpen(true); }}
                className="flex items-center gap-2 bg-primary text-primary-foreground px-5 py-2.5 text-xs uppercase tracking-widest font-body rounded-sm hover:bg-primary/90"
              >
                <Plus className="w-4 h-4" /> New Product
              </button>
            </>
          )}
        </div>
      </div>

      {bulkMode && (
        <div className="sticky top-0 z-10 bg-card border border-border rounded-sm px-4 py-3 flex items-center justify-between gap-4 flex-wrap">
          <p className="text-sm font-body">
            <span className="text-primary font-display text-lg mr-2">{selected.size}</span>
            <span className="text-muted-foreground uppercase tracking-widest text-xs">selected</span>
          </p>
          <button
            onClick={() => setBulkOpen(true)}
            disabled={selected.size === 0}
            className="flex items-center gap-2 bg-primary text-primary-foreground px-5 py-2 text-xs uppercase tracking-widest font-body rounded-sm hover:bg-primary/90 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Edit3 className="w-3.5 h-3.5" /> Edit collection & sizes
          </button>
        </div>
      )}

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {loading && Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="aspect-[3/4] gold-shimmer rounded-sm" />
        ))}
        {!loading && products.length === 0 && (
          <p className="col-span-full text-center py-16 font-elegant text-muted-foreground">
            No products yet. Add your first piece.
          </p>
        )}
        {products.map((p) => {
          const isSelected = selected.has(p.id);
          return (
          <div
            key={p.id}
            onClick={bulkMode ? () => toggleSelect(p.id) : undefined}
            className={`bg-card border rounded-sm overflow-hidden group transition-colors ${
              bulkMode ? "cursor-pointer" : ""
            } ${isSelected ? "border-primary ring-1 ring-primary" : "border-border"}`}
          >
            <div className="aspect-[3/4] bg-secondary relative overflow-hidden">
              {bulkMode && (
                <div className="absolute top-2 right-2 z-10 w-6 h-6 rounded-sm bg-noir/80 border border-border flex items-center justify-center">
                  {isSelected ? (
                    <CheckSquare className="w-4 h-4 text-primary" />
                  ) : (
                    <Square className="w-4 h-4 text-muted-foreground" />
                  )}
                </div>
              )}
              {p.images?.[0] ? (
                <img src={p.images[0]} alt={p.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-muted-foreground text-xs uppercase tracking-widest">No image</div>
              )}
              {!p.is_active && (
                <div className="absolute top-2 left-2 px-2 py-0.5 bg-noir/80 border border-border text-[10px] uppercase tracking-widest text-muted-foreground">
                  Inactive
                </div>
              )}
            </div>
            <div className="p-3 space-y-2">
              <p className="font-display text-sm text-foreground truncate">{p.name}</p>
              <div className="flex items-center justify-between">
                <p className="text-primary text-sm">KSh {Number(p.price).toLocaleString()}</p>
                <p className="text-[10px] text-muted-foreground uppercase tracking-widest">Stock: {p.stock}</p>
              </div>
              {!bulkMode && (
                <div className="flex gap-1 pt-2 border-t border-border">
                  <button onClick={() => { setEditing(p); setDialogOpen(true); }} className="flex-1 p-2 text-muted-foreground hover:text-primary flex justify-center">
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => toggleActive(p)} className="flex-1 p-2 text-muted-foreground hover:text-primary flex justify-center">
                    <Power className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => remove(p)} className="flex-1 p-2 text-muted-foreground hover:text-destructive flex justify-center">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          </div>
          );
        })}
      </div>

      <ProductFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        product={editing}
        onSaved={fetchProducts}
      />

      <BulkEditDialog
        open={bulkOpen}
        onOpenChange={setBulkOpen}
        productIds={Array.from(selected)}
        onSaved={() => { fetchProducts(); exitBulkMode(); }}
      />
    </div>
  );
};

export default AdminProducts;
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { MessageCircle, Check, X } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";

const AdminRequests = () => {
  const [requests, setRequests] = useState<any[]>([]);
  const [filter, setFilter] = useState("all");

  const fetchR = async () => {
    let q = supabase.from("item_requests").select("*").order("created_at", { ascending: false });
    if (filter !== "all") q = q.eq("status", filter);
    const { data } = await q;
    setRequests(data ?? []);
  };

  useEffect(() => {
    fetchR();
    const ch = supabase
      .channel("requests-realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "item_requests" }, fetchR)
      .subscribe();
    return () => { supabase.removeChannel(ch); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter]);

  const updateStatus = async (id: string, status: string) => {
    await supabase.from("item_requests").update({ status }).eq("id", id);
    toast.success("Updated");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl md:text-4xl gold-gradient-text">Item Requests</h1>
        <div className="h-px gold-gradient w-16 mt-2" />
      </div>

      <div className="flex gap-2">
        {["all", "new", "sourced", "dismissed"].map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`px-4 py-1.5 text-xs uppercase tracking-widest border rounded-sm ${
              filter === s ? "bg-primary text-primary-foreground border-primary" : "border-border text-muted-foreground hover:border-primary/50"
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {requests.length === 0 && (
          <p className="col-span-full text-center py-16 font-elegant text-muted-foreground">No requests.</p>
        )}
        {requests.map((r) => (
          <div key={r.id} className="bg-card border border-border p-5 rounded-sm space-y-3">
            <div className="flex justify-between items-start">
              <div>
                <p className="font-display text-lg text-foreground">{r.customer_name}</p>
                <p className="text-xs text-muted-foreground">{format(new Date(r.created_at), "PPp")}</p>
              </div>
              <span className="text-[10px] uppercase tracking-widest px-2 py-0.5 border border-border rounded-sm text-muted-foreground">
                {r.status}
              </span>
            </div>
            {r.category && <p className="text-xs text-primary uppercase tracking-widest">{r.category}</p>}
            <p className="text-sm text-foreground italic border-l-2 border-primary/40 pl-3">"{r.description}"</p>
            <p className="text-xs text-muted-foreground">📞 {r.customer_phone}</p>
            <div className="flex gap-2 pt-2 border-t border-border">
              <a
                href={`https://wa.me/${r.customer_phone.replace(/\D/g, "")}?text=${encodeURIComponent(`Hi ${r.customer_name}, regarding your request for ${r.description}...`)}`}
                target="_blank"
                rel="noreferrer"
                className="flex-1 flex items-center justify-center gap-2 bg-primary/10 text-primary border border-primary/30 py-2 text-xs uppercase tracking-widest rounded-sm hover:bg-primary/20"
              >
                <MessageCircle className="w-3 h-3" /> WhatsApp
              </a>
              <button onClick={() => updateStatus(r.id, "sourced")} className="p-2 border border-border text-green-400 hover:border-green-400/50 rounded-sm">
                <Check className="w-3.5 h-3.5" />
              </button>
              <button onClick={() => updateStatus(r.id, "dismissed")} className="p-2 border border-border text-red-400 hover:border-red-400/50 rounded-sm">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminRequests;
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { ArrowLeft, Phone, Mail, MapPin, Smartphone, Loader2 } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";

const statuses = ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled"] as const;

const AdminOrderDetail = () => {
  const { id } = useParams();
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [stkLoading, setStkLoading] = useState(false);
  const [notes, setNotes] = useState("");

  const fetch = async () => {
    const { data } = await supabase.from("orders").select("*").eq("id", id!).maybeSingle();
    setOrder(data);
    setNotes(data?.admin_notes ?? "");
    setLoading(false);
  };

  useEffect(() => {
    fetch();

    // Realtime: reflect callback-driven payment status updates instantly
    const channel = supabase
      .channel(`order-${id}`)
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "orders", filter: `id=eq.${id}` },
        (payload) => {
          setOrder((prev: any) => ({ ...prev, ...(payload.new as any) }));
          const next = payload.new as any;
          if (next.payment_status === "paid") {
            toast.success("Payment confirmed via M-Pesa", {
              description: next.admin_notes ?? undefined,
            });
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const updateField = async (patch: Record<string, any>) => {
    setSaving(true);
    const { error } = await (supabase.from("orders") as any).update(patch).eq("id", id!);
    if (error) toast.error(error.message);
    else {
      toast.success("Updated");
      setOrder({ ...order, ...patch });
    }
    setSaving(false);
  };

  const triggerStkPush = async () => {
    setStkLoading(true);
    const { data, error } = await supabase.functions.invoke("mpesa-stk-push", {
      body: { orderId: id, phone: order.customer_phone, amount: Number(order.total) },
    });
    if (error) toast.error(error.message);
    else toast.success("STK Push sent", { description: "Customer will receive a prompt." });
    setStkLoading(false);
  };

  if (loading) return <div className="flex justify-center py-20"><Loader2 className="w-6 h-6 text-primary animate-spin" /></div>;
  if (!order) return <p className="text-muted-foreground">Order not found.</p>;

  const items = Array.isArray(order.items) ? order.items : [];

  return (
    <div className="space-y-6 max-w-5xl">
      <Link to="/admin/orders" className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-muted-foreground hover:text-primary">
        <ArrowLeft className="w-3 h-3" /> Back
      </Link>

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl gold-gradient-text">{order.order_number}</h1>
          <p className="font-elegant text-muted-foreground mt-1">
            Placed {format(new Date(order.created_at), "PPP 'at' p")}
          </p>
        </div>
        <div className="text-right">
          <p className="font-elegant text-xs text-muted-foreground uppercase tracking-widest">Total</p>
          <p className="font-display text-3xl text-primary">KSh {Number(order.total).toLocaleString()}</p>
        </div>
      </div>

      {/* Status stepper */}
      <div className="bg-card border border-border p-5 rounded-sm">
        <p className="font-elegant text-xs text-muted-foreground uppercase tracking-widest mb-3">Order Status</p>
        <div className="flex flex-wrap gap-2">
          {statuses.map((s) => (
            <button
              key={s}
              disabled={saving}
              onClick={() => updateField({ status: s })}
              className={`px-3 py-1.5 text-xs uppercase tracking-widest border rounded-sm transition-all ${
                order.status === s
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-transparent text-muted-foreground border-border hover:border-primary/50"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-5">
        {/* Customer */}
        <div className="bg-card border border-border p-5 rounded-sm space-y-3">
          <h3 className="font-display text-lg">Customer</h3>
          <p className="text-foreground">{order.customer_name}</p>
          <div className="flex items-center gap-2 text-sm text-muted-foreground"><Phone className="w-4 h-4 text-primary" /> {order.customer_phone}</div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground"><Mail className="w-4 h-4 text-primary" /> {order.customer_email}</div>
          <div className="flex items-start gap-2 text-sm text-muted-foreground">
            <MapPin className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
            <span>{order.delivery_address}, {order.delivery_city}</span>
          </div>
          {order.delivery_notes && (
            <p className="text-xs text-muted-foreground italic border-l-2 border-primary/40 pl-3">
              "{order.delivery_notes}"
            </p>
          )}
        </div>

        {/* Payment */}
        <div className="bg-card border border-border p-5 rounded-sm space-y-4">
          <h3 className="font-display text-lg">Payment</h3>
          <div>
            <label className="font-elegant text-xs text-muted-foreground uppercase tracking-widest">Mode</label>
            <div className="flex gap-2 mt-2 flex-wrap">
              {(["mpesa", "cash_on_delivery", "bank_transfer"] as const).map((m) => (
                <button
                  key={m}
                  disabled={saving}
                  onClick={() => updateField({ payment_mode: m })}
                  className={`px-3 py-1 text-xs uppercase tracking-wider border rounded-sm ${
                    order.payment_mode === m
                      ? "bg-primary text-primary-foreground border-primary"
                      : "border-border text-muted-foreground"
                  }`}
                >
                  {m.replace(/_/g, " ")}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="font-elegant text-xs text-muted-foreground uppercase tracking-widest">Status</label>
            <div className="flex gap-2 mt-2">
              {["unpaid", "paid", "refunded"].map((s) => (
                <button
                  key={s}
                  disabled={saving}
                  onClick={() => updateField({ payment_status: s })}
                  className={`px-3 py-1 text-xs uppercase tracking-wider border rounded-sm ${
                    order.payment_status === s
                      ? "bg-primary text-primary-foreground border-primary"
                      : "border-border text-muted-foreground"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
          <button
            onClick={triggerStkPush}
            disabled={stkLoading || order.payment_mode !== "mpesa"}
            className="w-full flex items-center justify-center gap-2 bg-primary text-primary-foreground py-2.5 font-body text-sm uppercase tracking-widest rounded-sm hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {stkLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Smartphone className="w-4 h-4" />}
            Trigger M-Pesa STK Push
          </button>
        </div>
      </div>

      {/* Items */}
      <div className="bg-card border border-border rounded-sm overflow-hidden">
        <div className="p-5 border-b border-border">
          <h3 className="font-display text-lg">Items</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-secondary/30">
              <tr className="text-left text-xs font-body uppercase tracking-widest text-muted-foreground">
                <th className="px-5 py-3">Product</th>
                <th className="px-5 py-3">Size</th>
                <th className="px-5 py-3">Qty</th>
                <th className="px-5 py-3">Price</th>
                <th className="px-5 py-3 text-right">Subtotal</th>
              </tr>
            </thead>
            <tbody>
              {items.map((it: any, i: number) => (
                <tr key={i} className="border-t border-border">
                  <td className="px-5 py-3 text-foreground">{it.name}</td>
                  <td className="px-5 py-3 text-muted-foreground">{it.size ?? "—"}</td>
                  <td className="px-5 py-3 text-muted-foreground">{it.quantity}</td>
                  <td className="px-5 py-3 text-muted-foreground">KSh {Number(it.price).toLocaleString()}</td>
                  <td className="px-5 py-3 text-right text-foreground">KSh {(Number(it.price) * it.quantity).toLocaleString()}</td>
                </tr>
              ))}
              <tr className="border-t border-border">
                <td colSpan={4} className="px-5 py-2 text-right text-muted-foreground text-xs uppercase tracking-widest">Subtotal</td>
                <td className="px-5 py-2 text-right text-foreground">KSh {Number(order.subtotal).toLocaleString()}</td>
              </tr>
              <tr>
                <td colSpan={4} className="px-5 py-2 text-right text-muted-foreground text-xs uppercase tracking-widest">Delivery</td>
                <td className="px-5 py-2 text-right text-foreground">KSh {Number(order.delivery_fee).toLocaleString()}</td>
              </tr>
              <tr className="border-t border-border">
                <td colSpan={4} className="px-5 py-3 text-right font-display text-primary uppercase tracking-widest">Total</td>
                <td className="px-5 py-3 text-right font-display text-primary">KSh {Number(order.total).toLocaleString()}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Admin notes */}
      <div className="bg-card border border-border p-5 rounded-sm space-y-3">
        <h3 className="font-display text-lg">Admin Notes</h3>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={3}
          className="w-full bg-secondary/50 border border-border rounded-sm px-3 py-2 text-sm focus:outline-none focus:border-primary"
        />
        <button
          onClick={() => updateField({ admin_notes: notes })}
          disabled={saving}
          className="text-xs uppercase tracking-widest font-body bg-primary text-primary-foreground px-4 py-2 rounded-sm hover:bg-primary/90"
        >
          Save notes
        </button>
      </div>
    </div>
  );
};

export default AdminOrderDetail;
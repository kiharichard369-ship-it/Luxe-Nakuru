import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { z } from "zod";
import { useCart } from "@/contexts/CartContext";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/hooks/use-toast";
import { Smartphone, ShieldCheck, Truck } from "lucide-react";

const DELIVERY_FEE = 300;
const formatKsh = (n: number) => `KSh ${n.toLocaleString("en-KE")}`;

const schema = z.object({
  customer_name: z.string().trim().min(2, "Name required").max(100),
  customer_email: z.string().trim().email("Valid email required").max(255),
  customer_phone: z.string().trim().regex(/^(?:\+254|0)[17]\d{8}$/, "Valid Kenyan phone required"),
  delivery_address: z.string().trim().min(5, "Address required").max(300),
  delivery_city: z.string().trim().min(2, "City required").max(100),
  delivery_notes: z.string().max(500).optional(),
});

const Checkout = () => {
  const navigate = useNavigate();
  const { items, subtotal, clearCart } = useCart();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    customer_name: "",
    customer_email: user?.email ?? "",
    customer_phone: "",
    delivery_address: "",
    delivery_city: "Nakuru",
    delivery_notes: "",
  });

  const total = subtotal + DELIVERY_FEE;

  if (items.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="text-center">
          <h1 className="font-display text-3xl text-foreground mb-3">Your bag is empty</h1>
          <Button onClick={() => navigate("/shop")} className="bg-primary text-primary-foreground">
            Continue Shopping
          </Button>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = schema.safeParse(form);
    if (!parsed.success) {
      toast({ title: "Invalid input", description: parsed.error.errors[0].message, variant: "destructive" });
      return;
    }
    setLoading(true);
    const orderItems = items.map((i) => ({
      product_id: i.product_id,
      name: i.product.name,
      price: i.product.price,
      quantity: i.quantity,
      size: i.size,
      image: i.product.images?.[0] ?? null,
    }));

    const insertPayload: any = {
      ...parsed.data,
      user_id: user?.id ?? null,
      items: orderItems,
      subtotal,
      delivery_fee: DELIVERY_FEE,
      total,
      payment_mode: "mpesa",
    };
    const { data, error } = await supabase
      .from("orders")
      .insert(insertPayload)
      .select("order_number")
      .single();

    setLoading(false);
    if (error || !data) {
      toast({ title: "Order failed", description: error?.message ?? "Try again", variant: "destructive" });
      return;
    }
    await clearCart();
    navigate(`/order-confirmation/${data.order_number}`);
  };

  return (
    <div className="min-h-screen py-12 px-4">
      <div className="container mx-auto max-w-6xl">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <p className="font-body text-xs uppercase tracking-[0.3em] text-primary mb-2">Checkout</p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-foreground mb-2">Complete Your Order</h1>
          <div className="h-px gold-gradient w-24 mb-10" />
        </motion.div>

        <div className="grid lg:grid-cols-[1fr,420px] gap-10">
          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-8">
            <section>
              <h2 className="font-display text-xl font-bold text-foreground mb-5 flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center font-bold">1</span>
                Contact Details
              </h2>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <Label className="font-body text-xs uppercase tracking-widest">Full Name</Label>
                  <Input value={form.customer_name} onChange={(e) => setForm({ ...form, customer_name: e.target.value })} className="mt-2 h-11" required />
                </div>
                <div>
                  <Label className="font-body text-xs uppercase tracking-widest">Email</Label>
                  <Input type="email" value={form.customer_email} onChange={(e) => setForm({ ...form, customer_email: e.target.value })} className="mt-2 h-11" required />
                </div>
                <div className="sm:col-span-2">
                  <Label className="font-body text-xs uppercase tracking-widest">M-Pesa Phone Number</Label>
                  <Input placeholder="0712345678" value={form.customer_phone} onChange={(e) => setForm({ ...form, customer_phone: e.target.value })} className="mt-2 h-11" required />
                  <p className="text-xs text-muted-foreground mt-2 font-body">We'll send a payment prompt to this number</p>
                </div>
              </div>
            </section>

            <section>
              <h2 className="font-display text-xl font-bold text-foreground mb-5 flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center font-bold">2</span>
                Delivery
              </h2>
              <div className="space-y-4">
                <div>
                  <Label className="font-body text-xs uppercase tracking-widest">Address</Label>
                  <Input value={form.delivery_address} onChange={(e) => setForm({ ...form, delivery_address: e.target.value })} placeholder="Building, street, estate" className="mt-2 h-11" required />
                </div>
                <div>
                  <Label className="font-body text-xs uppercase tracking-widest">City / Town</Label>
                  <Input value={form.delivery_city} onChange={(e) => setForm({ ...form, delivery_city: e.target.value })} className="mt-2 h-11" required />
                </div>
                <div>
                  <Label className="font-body text-xs uppercase tracking-widest">Notes (optional)</Label>
                  <Textarea value={form.delivery_notes} onChange={(e) => setForm({ ...form, delivery_notes: e.target.value })} className="mt-2" rows={3} />
                </div>
              </div>
            </section>

            <section className="border border-primary/20 bg-primary/5 rounded-sm p-5">
              <div className="flex items-center gap-3 mb-2">
                <Smartphone className="w-5 h-5 text-primary" />
                <h3 className="font-display text-base font-bold text-foreground">Payment via M-Pesa</h3>
              </div>
              <p className="font-body text-sm text-muted-foreground">
                After placing your order, you'll receive an M-Pesa STK Push prompt on the phone number provided. Enter your M-Pesa PIN to complete payment.
              </p>
            </section>

            <Button type="submit" disabled={loading} className="w-full lg:hidden bg-primary hover:bg-primary/90 text-primary-foreground h-12 font-body uppercase tracking-widest text-xs">
              {loading ? "Placing order..." : `Place Order — ${formatKsh(total)}`}
            </Button>
          </form>

          {/* Summary */}
          <aside className="lg:sticky lg:top-24 h-fit">
            <div className="bg-secondary/30 border border-border p-6 rounded-sm">
              <h3 className="font-display text-lg font-bold gold-gradient-text mb-5 tracking-wider">Order Summary</h3>
              <div className="space-y-4 max-h-72 overflow-y-auto pr-2">
                {items.map((item) => (
                  <div key={item.id} className="flex gap-3">
                    <div className="w-14 h-18 bg-secondary flex-shrink-0 overflow-hidden rounded-sm">
                      {item.product.images?.[0] && (
                        <img src={item.product.images[0]} alt={item.product.name} className="w-full h-full object-cover" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-body text-sm text-foreground line-clamp-1">{item.product.name}</p>
                      {item.size && <p className="text-xs text-muted-foreground">{item.size}</p>}
                      <p className="text-xs text-muted-foreground">Qty: {item.quantity}</p>
                    </div>
                    <p className="font-elegant text-sm text-primary whitespace-nowrap">
                      {formatKsh(item.product.price * item.quantity)}
                    </p>
                  </div>
                ))}
              </div>
              <div className="h-px bg-border my-5" />
              <div className="space-y-2 font-body text-sm">
                <div className="flex justify-between text-muted-foreground">
                  <span>Subtotal</span><span>{formatKsh(subtotal)}</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>Delivery</span><span>{formatKsh(DELIVERY_FEE)}</span>
                </div>
              </div>
              <div className="h-px gold-gradient my-4" />
              <div className="flex justify-between items-baseline mb-5">
                <span className="font-body text-xs uppercase tracking-widest text-muted-foreground">Total</span>
                <span className="font-display text-2xl font-bold gold-gradient-text">{formatKsh(total)}</span>
              </div>
              <Button onClick={handleSubmit} disabled={loading} className="hidden lg:flex w-full bg-primary hover:bg-primary/90 text-primary-foreground h-12 font-body uppercase tracking-widest text-xs">
                {loading ? "Placing order..." : "Place Order"}
              </Button>
              <div className="mt-5 space-y-2">
                <div className="flex items-center gap-2 text-xs text-muted-foreground font-body">
                  <ShieldCheck className="w-4 h-4 text-primary" />
                  <span>Secure M-Pesa payment</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground font-body">
                  <Truck className="w-4 h-4 text-primary" />
                  <span>Same-day delivery in Nakuru</span>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};

export default Checkout;

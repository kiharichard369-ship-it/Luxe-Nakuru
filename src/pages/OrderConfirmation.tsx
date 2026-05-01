import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { Check, MessageCircle, ArrowRight } from "lucide-react";
import { SiInstagram } from "react-icons/si";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";

const formatKsh = (n: number) => `KSh ${n.toLocaleString("en-KE")}`;

const OrderConfirmation = () => {
  const { orderNumber } = useParams();
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrder = async () => {
      if (!orderNumber) return;
      const { data } = await supabase.from("orders").select("*").eq("order_number", orderNumber).maybeSingle();
      setOrder(data);
      setLoading(false);
    };
    fetchOrder();
  }, [orderNumber]);

  const whatsappUrl = order
    ? `https://wa.me/254712345678?text=${encodeURIComponent(`Hi LUXE, I just placed order ${order.order_number}. Awaiting M-Pesa prompt.`)}`
    : "#";

  return (
    <div className="min-h-screen py-16 px-4 flex items-center justify-center relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-background to-background" />
      <div className="absolute inset-0 grain-overlay opacity-20" />

      <div className="relative container max-w-2xl mx-auto text-center">
        <motion.div
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 200, damping: 15 }}
          className="w-24 h-24 mx-auto mb-8 rounded-full bg-gradient-to-br from-primary to-primary-glow flex items-center justify-center shadow-[0_0_60px_-10px_hsl(var(--primary)/0.6)]"
        >
          <Check className="w-12 h-12 text-primary-foreground" strokeWidth={3} />
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <p className="font-body text-xs uppercase tracking-[0.3em] text-primary mb-3">Order Confirmed</p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-foreground mb-3">
            Thank you for your order
          </h1>
          <p className="font-elegant text-xl text-muted-foreground italic mb-2">
            "Dressed for the bold."
          </p>
          {loading ? (
            <div className="h-6 w-40 mx-auto gold-shimmer rounded mt-4" />
          ) : order ? (
            <>
              <div className="h-px gold-gradient w-32 mx-auto my-6" />
              <p className="font-body text-sm text-muted-foreground mb-1">Order Number</p>
              <p className="font-display text-2xl font-bold gold-gradient-text tracking-wider mb-6">
                {order.order_number}
              </p>

              <div className="bg-secondary/30 border border-border rounded-sm p-6 text-left max-w-md mx-auto mb-8">
                <div className="space-y-2 font-body text-sm">
                  <div className="flex justify-between text-muted-foreground">
                    <span>Total Paid</span>
                    <span className="text-foreground font-semibold">{formatKsh(Number(order.total))}</span>
                  </div>
                  <div className="flex justify-between text-muted-foreground">
                    <span>Payment</span>
                    <span className="text-foreground capitalize">M-Pesa</span>
                  </div>
                  <div className="flex justify-between text-muted-foreground">
                    <span>Delivery to</span>
                    <span className="text-foreground">{order.delivery_city}</span>
                  </div>
                </div>
                <div className="h-px bg-border my-4" />
                <p className="text-xs text-muted-foreground font-body">
                  📱 Check your phone <span className="text-primary font-semibold">{order.customer_phone}</span> for the M-Pesa STK Push prompt to complete payment.
                </p>
              </div>
            </>
          ) : (
            <p className="text-muted-foreground mt-4">Order details unavailable.</p>
          )}

          <div className="flex flex-col sm:flex-row gap-3 justify-center items-center mb-10">
            <Button asChild className="bg-[#25D366] hover:bg-[#20bd5a] text-white h-11 font-body uppercase tracking-widest text-xs">
              <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
                <MessageCircle className="w-4 h-4 mr-2" /> Chat on WhatsApp
              </a>
            </Button>
            <Button asChild variant="outline" className="border-primary/40 text-primary hover:bg-primary hover:text-primary-foreground h-11 font-body uppercase tracking-widest text-xs">
              <Link to="/shop">
                Continue Shopping <ArrowRight className="w-4 h-4 ml-2" />
              </Link>
            </Button>
          </div>

          <div className="flex items-center justify-center gap-6">
            <p className="font-body text-xs uppercase tracking-widest text-muted-foreground">Follow us</p>
            <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary transition-colors">
              <SiInstagram className="w-5 h-5" />
            </a>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default OrderConfirmation;

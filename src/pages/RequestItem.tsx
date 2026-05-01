import { useState } from "react";
import { motion } from "framer-motion";
import { Sparkles, Check, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

const RequestItem = () => {
  const [submitted, setSubmitted] = useState(false);

  if (submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center max-w-md">
          <div className="w-16 h-16 rounded-full gold-gradient flex items-center justify-center mx-auto mb-6">
            <Check className="w-8 h-8 text-primary-foreground" />
          </div>
          <h2 className="font-display text-3xl font-bold text-foreground mb-4">Request Received</h2>
          <p className="font-elegant text-lg text-muted-foreground italic mb-8">We'll source it for you — the Luxe way.</p>
          <a
            href="https://wa.me/254700000000"
            className="inline-flex items-center gap-2 text-primary hover:text-gold-light transition-colors"
          >
            <MessageCircle className="w-5 h-5" />
            <span className="font-body text-sm">Chat with us on WhatsApp</span>
          </a>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-12 px-4">
      <div className="container mx-auto max-w-xl">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-12">
          <Sparkles className="w-8 h-8 text-primary mx-auto mb-4" />
          <h1 className="font-display text-4xl font-bold text-foreground mb-4">Request an Item</h1>
          <p className="font-elegant text-lg text-muted-foreground italic">Tell us what you're looking for</p>
          <div className="h-px gold-gradient w-24 mx-auto mt-6" />
        </motion.div>

        <motion.form
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          onSubmit={(e) => { e.preventDefault(); setSubmitted(true); }}
          className="space-y-6"
        >
          <div>
            <label className="font-body text-sm text-muted-foreground block mb-2">Your Name</label>
            <Input placeholder="Enter your name" required className="bg-secondary border-border focus:border-primary" />
          </div>
          <div>
            <label className="font-body text-sm text-muted-foreground block mb-2">Phone Number</label>
            <Input placeholder="0712 345 678" required className="bg-secondary border-border focus:border-primary" />
          </div>
          <div>
            <label className="font-body text-sm text-muted-foreground block mb-2">Describe the Item</label>
            <Textarea placeholder="e.g. Red Versace silk scarf, size medium..." required rows={4} className="bg-secondary border-border focus:border-primary" />
          </div>
          <Button type="submit" size="lg" className="w-full gold-gradient text-primary-foreground font-body uppercase tracking-wider text-sm hover:opacity-90">
            Submit Request
          </Button>
        </motion.form>
      </div>
    </div>
  );
};

export default RequestItem;

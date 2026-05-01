import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { z } from "zod";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/hooks/use-toast";
import authBg from "@/assets/auth-bg.jpg";

const schema = z.object({
  fullName: z.string().trim().min(2, "Name too short").max(100),
  phone: z.string().trim().regex(/^(?:\+254|0)[17]\d{8}$/, "Enter a valid Kenyan phone (e.g. 0712345678)"),
  email: z.string().trim().email("Invalid email").max(255),
  password: z.string().min(8, "Min 8 characters").max(100),
});

const Signup = () => {
  const navigate = useNavigate();
  const { signUp } = useAuth();
  const [form, setForm] = useState({ fullName: "", phone: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = schema.safeParse(form);
    if (!parsed.success) {
      toast({ title: "Invalid input", description: parsed.error.errors[0].message, variant: "destructive" });
      return;
    }
    setLoading(true);
    const { error } = await signUp(parsed.data.email, parsed.data.password, parsed.data.fullName, parsed.data.phone);
    setLoading(false);
    if (error) {
      toast({ title: "Sign up failed", description: error.message, variant: "destructive" });
      return;
    }
    toast({ title: "Welcome to LUXE", description: "Check your email to verify your account." });
    navigate("/");
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      {/* Left visual */}
      <div className="hidden lg:flex relative bg-noir items-center justify-center overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-40"
          style={{ backgroundImage: `url(${authBg})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-br from-noir via-noir/70 to-transparent" />
        <div className="absolute inset-0 grain-overlay opacity-30" />
        <div className="relative z-10 text-center px-12">
          <h1 className="font-display text-7xl font-bold gold-gradient-text tracking-[0.2em] leading-none">LUXE</h1>
          <div className="h-px gold-gradient w-32 mx-auto my-6" />
          <p className="font-elegant text-2xl text-cream/80 italic">Join the bold.</p>
        </div>
      </div>

      {/* Right form */}
      <div className="flex items-center justify-center p-6 sm:p-12 bg-background">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
          <Link to="/" className="lg:hidden block text-center mb-8">
            <span className="font-display text-3xl font-bold gold-gradient-text tracking-wider">LUXE</span>
          </Link>
          <h2 className="font-display text-3xl font-bold text-foreground mb-2">Create Account</h2>
          <p className="font-body text-sm text-muted-foreground mb-8">
            Already a member?{" "}
            <Link to="/login" className="text-primary hover:underline">Sign in</Link>
          </p>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="fullName" className="font-body text-xs uppercase tracking-widest">Full Name</Label>
              <Input id="fullName" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className="mt-2 h-11" />
            </div>
            <div>
              <Label htmlFor="phone" className="font-body text-xs uppercase tracking-widest">Phone (M-Pesa)</Label>
              <Input id="phone" placeholder="0712345678" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="mt-2 h-11" />
            </div>
            <div>
              <Label htmlFor="email" className="font-body text-xs uppercase tracking-widest">Email</Label>
              <Input id="email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="mt-2 h-11" />
            </div>
            <div>
              <Label htmlFor="password" className="font-body text-xs uppercase tracking-widest">Password</Label>
              <Input id="password" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="mt-2 h-11" />
            </div>
            <Button type="submit" disabled={loading} className="w-full bg-primary hover:bg-primary/90 text-primary-foreground h-12 font-body uppercase tracking-widest text-xs">
              {loading ? "Creating..." : "Create Account"}
            </Button>
          </form>
        </motion.div>
      </div>
    </div>
  );
};

export default Signup;

import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  BarChart3,
  Inbox,
  Settings,
  LogOut,
  Bell,
  Crown,
  ShieldAlert,
  Menu,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

const navItems = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/admin/orders", label: "Orders", icon: ShoppingBag },
  { to: "/admin/products", label: "Products", icon: Package },
  { to: "/admin/analytics", label: "Analytics", icon: BarChart3 },
  { to: "/admin/requests", label: "Requests", icon: Inbox },
  { to: "/admin/seo-warnings", label: "SEO Warnings", icon: ShieldAlert },
  { to: "/admin/settings", label: "Settings", icon: Settings },
];

const AdminLayout = () => {
  const { signOut, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [pendingCount, setPendingCount] = useState(0);
  const [bellShake, setBellShake] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const currentItem =
    [...navItems]
      .sort((a, b) => b.to.length - a.to.length)
      .find((i) =>
        i.end ? location.pathname === i.to : location.pathname.startsWith(i.to),
      ) ?? navItems[0];

  useEffect(() => {
    const fetchPending = async () => {
      const { count } = await supabase
        .from("orders")
        .select("*", { count: "exact", head: true })
        .eq("status", "pending");
      setPendingCount(count ?? 0);
    };
    fetchPending();

    const channel = supabase
      .channel("admin-orders")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "orders" },
        (payload) => {
          setPendingCount((c) => c + 1);
          setBellShake(true);
          setTimeout(() => setBellShake(false), 1000);
          toast.success(`New order: ${(payload.new as any).order_number}`, {
            description: `${(payload.new as any).customer_name} — KSh ${(payload.new as any).total}`,
          });
        }
      )
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "orders" },
        () => fetchPending()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const handleSignOut = async () => {
    await signOut();
    navigate("/login");
  };

  const renderNav = (onItemClick?: () => void) => (
    <>
      {navItems.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          onClick={onItemClick}
          className={({ isActive }) =>
            `flex items-center gap-3 px-3 py-2.5 rounded-sm text-sm font-body tracking-wide transition-all ${
              isActive
                ? "bg-primary/10 text-primary border-l-2 border-primary"
                : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
            }`
          }
        >
          <item.icon className="w-4 h-4" />
          {item.label}
        </NavLink>
      ))}
    </>
  );

  return (
    <div className="min-h-screen bg-noir flex w-full">
      {/* Sidebar */}
      <aside className="hidden md:flex w-60 flex-col bg-[hsl(0,0%,6%)] border-r border-border fixed inset-y-0 left-0 z-40">
        <div className="h-16 flex items-center gap-2 px-6 border-b border-border">
          <Crown className="w-5 h-5 text-primary" />
          <span className="font-display text-lg gold-gradient-text tracking-wider">LUXE</span>
          <span className="font-elegant text-xs text-muted-foreground tracking-widest uppercase">Admin</span>
        </div>
        <nav className="flex-1 px-3 py-6 space-y-1">
          {renderNav()}
        </nav>
        <div className="p-4 border-t border-border">
          <button
            onClick={handleSignOut}
            className="flex items-center gap-3 w-full px-3 py-2 text-sm text-muted-foreground hover:text-primary transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sign out
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 md:ml-60 flex flex-col min-w-0">
        {/* Topbar */}
        <header className="h-16 border-b border-border bg-[hsl(0,0%,7%)] flex items-center justify-between px-4 md:px-6 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <button
                  className="md:hidden p-2 -ml-2 text-foreground hover:text-primary transition-colors"
                  aria-label="Open menu"
                >
                  <Menu className="w-5 h-5" />
                </button>
              </SheetTrigger>
              <SheetContent side="left" className="w-64 p-0 bg-[hsl(0,0%,6%)] border-border">
                <div className="h-16 flex items-center gap-2 px-6 border-b border-border">
                  <Crown className="w-5 h-5 text-primary" />
                  <span className="font-display text-lg gold-gradient-text tracking-wider">LUXE</span>
                  <span className="font-elegant text-xs text-muted-foreground tracking-widest uppercase">
                    Admin
                  </span>
                </div>
                <nav className="flex-1 px-3 py-6 space-y-1">
                  {renderNav(() => setMobileOpen(false))}
                </nav>
                <div className="p-4 border-t border-border">
                  <button
                    onClick={() => {
                      setMobileOpen(false);
                      handleSignOut();
                    }}
                    className="flex items-center gap-3 w-full px-3 py-2 text-sm text-muted-foreground hover:text-primary transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    Sign out
                  </button>
                </div>
              </SheetContent>
            </Sheet>

            <div className="min-w-0">
              <p className="font-elegant text-[10px] text-muted-foreground tracking-widest uppercase">
                {currentItem.label}
              </p>
              <p className="font-display text-sm text-foreground truncate max-w-[180px] sm:max-w-[260px]">
                {user?.email}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <motion.button
              animate={bellShake ? { rotate: [0, -15, 15, -15, 0] } : {}}
              transition={{ duration: 0.5 }}
              onClick={() => navigate("/admin/orders?status=pending")}
              className="relative text-muted-foreground hover:text-primary transition-colors"
              aria-label="Notifications"
            >
              <Bell className="w-5 h-5" />
              {pendingCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-primary text-primary-foreground text-[10px] font-bold flex items-center justify-center">
                  {pendingCount}
                </span>
              )}
            </motion.button>
          </div>
        </header>

        <main className="flex-1 p-4 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
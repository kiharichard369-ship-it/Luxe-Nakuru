import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import {
  ShoppingBag,
  Clock,
  TrendingUp,
  Inbox,
  ArrowUpRight,
  Users,
} from "lucide-react";
import { motion } from "framer-motion";
import { format, subDays, startOfDay, eachDayOfInterval, isSameDay } from "date-fns";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface Stats {
  ordersToday: number;
  pending: number;
  revenue: number;
  newRequests: number;
  newCustomers: number;
}

interface Order {
  id: string;
  order_number: string;
  customer_name: string;
  total: number;
  status: string;
  created_at: string;
  payment_status: string | null;
  items?: any;
}

const statusColor: Record<string, string> = {
  pending: "bg-yellow-500/10 text-yellow-400 border-yellow-500/30",
  confirmed: "bg-blue-500/10 text-blue-400 border-blue-500/30",
  processing: "bg-purple-500/10 text-purple-400 border-purple-500/30",
  shipped: "bg-cyan-500/10 text-cyan-400 border-cyan-500/30",
  delivered: "bg-green-500/10 text-green-400 border-green-500/30",
  cancelled: "bg-red-500/10 text-red-400 border-red-500/30",
};

const RANGES = [
  { label: "Last 7 days", value: "7" },
  { label: "Last 14 days", value: "14" },
  { label: "Last 30 days", value: "30" },
  { label: "Last 90 days", value: "90" },
];

const STATUS_COLORS: Record<string, string> = {
  pending: "#eab308",
  confirmed: "#3b82f6",
  processing: "#a855f7",
  shipped: "#06b6d4",
  delivered: "#22c55e",
  cancelled: "#ef4444",
};

const AdminDashboard = () => {
  const [stats, setStats] = useState<Stats>({
    ordersToday: 0,
    pending: 0,
    revenue: 0,
    newRequests: 0,
    newCustomers: 0,
  });
  const [recent, setRecent] = useState<Order[]>([]);
  const [rangeOrders, setRangeOrders] = useState<Order[]>([]);
  const [range, setRange] = useState("14");
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const days = parseInt(range, 10);
    const rangeStart = startOfDay(subDays(new Date(), days - 1));

    const [
      ordersTodayRes,
      pendingRes,
      revenueRes,
      requestsRes,
      recentRes,
      rangeRes,
      newCustomersRes,
    ] = await Promise.all([
      supabase.from("orders").select("*", { count: "exact", head: true }).gte("created_at", today.toISOString()),
      supabase.from("orders").select("*", { count: "exact", head: true }).eq("status", "pending"),
      supabase.from("orders").select("total").eq("payment_status", "paid"),
      supabase.from("item_requests").select("*", { count: "exact", head: true }).eq("status", "new"),
      supabase
        .from("orders")
        .select("id,order_number,customer_name,total,status,created_at,payment_status")
        .order("created_at", { ascending: false })
        .limit(8),
      supabase
        .from("orders")
        .select("id,order_number,customer_name,total,status,created_at,payment_status,items")
        .gte("created_at", rangeStart.toISOString())
        .order("created_at", { ascending: true }),
      supabase
        .from("profiles")
        .select("*", { count: "exact", head: true })
        .gte("created_at", rangeStart.toISOString()),
    ]);

    setStats({
      ordersToday: ordersTodayRes.count ?? 0,
      pending: pendingRes.count ?? 0,
      revenue: (revenueRes.data ?? []).reduce((s, o) => s + Number(o.total), 0),
      newRequests: requestsRes.count ?? 0,
      newCustomers: newCustomersRes.count ?? 0,
    });
    setRecent((recentRes.data as Order[]) ?? []);
    setRangeOrders((rangeRes.data as Order[]) ?? []);
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
    const ch = supabase
      .channel("dashboard-orders")
      .on("postgres_changes", { event: "*", schema: "public", table: "orders" }, fetchData)
      .subscribe();
    return () => {
      supabase.removeChannel(ch);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [range]);

  const cards = [
    { label: "Orders Today", value: stats.ordersToday, icon: ShoppingBag },
    { label: "Pending", value: stats.pending, icon: Clock },
    { label: "Revenue (Paid)", value: `KSh ${stats.revenue.toLocaleString()}`, icon: TrendingUp },
    { label: "New Customers", value: stats.newCustomers, icon: Users },
    { label: "New Requests", value: stats.newRequests, icon: Inbox },
  ];

  // Build chart series from rangeOrders
  const days = parseInt(range, 10);
  const interval = eachDayOfInterval({
    start: startOfDay(subDays(new Date(), days - 1)),
    end: new Date(),
  });
  const series = interval.map((d) => {
    const dayOrders = rangeOrders.filter((o) => isSameDay(new Date(o.created_at), d));
    const revenue = dayOrders
      .filter((o) => o.payment_status === "paid")
      .reduce((s, o) => s + Number(o.total), 0);
    return {
      date: format(d, days > 30 ? "MMM d" : "MMM d"),
      shortDate: format(d, "MMM d"),
      orders: dayOrders.length,
      revenue,
    };
  });

  const statusBreakdown = Object.entries(
    rangeOrders.reduce<Record<string, number>>((acc, o) => {
      acc[o.status] = (acc[o.status] ?? 0) + 1;
      return acc;
    }, {})
  ).map(([name, value]) => ({ name, value }));

  const productMap: Record<string, number> = {};
  for (const o of rangeOrders) {
    const items = Array.isArray(o.items) ? (o.items as any[]) : [];
    for (const it of items) {
      const name = it?.name ?? "Unknown";
      productMap[name] = (productMap[name] ?? 0) + (it?.quantity ?? 1);
    }
  }
  const topProducts = Object.entries(productMap)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);
  const maxTop = Math.max(1, ...topProducts.map((p) => p.count));

  const totalRangeRevenue = series.reduce((s, d) => s + d.revenue, 0);
  const totalRangeOrders = series.reduce((s, d) => s + d.orders, 0);

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl md:text-4xl gold-gradient-text">Dashboard</h1>
          <div className="h-px gold-gradient w-16 mt-2" />
          <p className="font-elegant text-muted-foreground mt-2">An overview of your atelier.</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="font-elegant text-xs text-muted-foreground uppercase tracking-widest hidden md:block">
            Range
          </span>
          <Select value={range} onValueChange={setRange}>
            <SelectTrigger className="w-[180px] bg-card border-border">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {RANGES.map((r) => (
                <SelectItem key={r.value} value={r.value}>
                  {r.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {cards.map((card, i) => (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="relative bg-card border border-border p-5 rounded-sm overflow-hidden group hover:border-primary/50 transition-colors"
          >
            <div className="absolute top-0 right-0 w-20 h-20 bg-primary/5 rounded-full blur-2xl group-hover:bg-primary/10 transition-all" />
            <card.icon className="w-5 h-5 text-primary mb-3" />
            <p className="font-elegant text-xs text-muted-foreground uppercase tracking-widest">{card.label}</p>
            <p className="font-display text-2xl md:text-3xl text-foreground mt-1">
              {loading ? <span className="inline-block w-16 h-7 gold-shimmer rounded-sm" /> : card.value}
            </p>
          </motion.div>
        ))}
      </div>

      {/* Revenue area chart */}
      <div className="bg-card border border-border rounded-sm p-5">
        <div className="flex items-start justify-between mb-4 flex-wrap gap-3">
          <div>
            <h2 className="font-display text-xl text-foreground">Revenue & Orders</h2>
            <p className="font-elegant text-xs text-muted-foreground uppercase tracking-widest mt-1">
              Last {range} days
            </p>
          </div>
          <div className="flex gap-6 text-right">
            <div>
              <p className="font-elegant text-[10px] text-muted-foreground uppercase tracking-widest">Revenue</p>
              <p className="font-display text-lg text-primary">KSh {totalRangeRevenue.toLocaleString()}</p>
            </div>
            <div>
              <p className="font-elegant text-[10px] text-muted-foreground uppercase tracking-widest">Orders</p>
              <p className="font-display text-lg text-foreground">{totalRangeOrders}</p>
            </div>
          </div>
        </div>
        <div className="h-[260px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={series} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="goldFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.5} />
                  <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
              <XAxis
                dataKey="date"
                stroke="hsl(var(--muted-foreground))"
                fontSize={11}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                stroke="hsl(var(--muted-foreground))"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => (v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v)}
              />
              <Tooltip
                contentStyle={{
                  background: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: 4,
                  fontSize: 12,
                }}
                labelStyle={{ color: "hsl(var(--foreground))" }}
                formatter={(value: number, name: string) =>
                  name === "revenue" ? [`KSh ${value.toLocaleString()}`, "Revenue"] : [value, "Orders"]
                }
              />
              <Area
                type="monotone"
                dataKey="revenue"
                stroke="hsl(var(--primary))"
                strokeWidth={2}
                fill="url(#goldFill)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Two-column row: orders bar + status donut */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="bg-card border border-border rounded-sm p-5 lg:col-span-2">
          <h2 className="font-display text-xl text-foreground mb-4">Orders Per Day</h2>
          <div className="h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={series} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    background: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: 4,
                    fontSize: 12,
                  }}
                  cursor={{ fill: "hsl(var(--secondary) / 0.4)" }}
                />
                <Bar dataKey="orders" fill="hsl(var(--primary))" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-card border border-border rounded-sm p-5">
          <h2 className="font-display text-xl text-foreground mb-4">Order Status</h2>
          {statusBreakdown.length === 0 ? (
            <p className="text-muted-foreground text-sm font-elegant">No orders in range.</p>
          ) : (
            <div className="h-[240px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusBreakdown}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={2}
                    stroke="hsl(var(--card))"
                  >
                    {statusBreakdown.map((entry) => (
                      <Cell key={entry.name} fill={STATUS_COLORS[entry.name] ?? "hsl(var(--muted))"} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      background: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: 4,
                      fontSize: 12,
                    }}
                  />
                  <Legend
                    wrapperStyle={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.1em" }}
                    iconType="circle"
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Top products */}
      <div className="bg-card border border-border rounded-sm p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-xl text-foreground">Top Products</h2>
          <span className="font-elegant text-xs text-muted-foreground uppercase tracking-widest">
            Last {range} days
          </span>
        </div>
        {topProducts.length === 0 ? (
          <p className="text-muted-foreground text-sm font-elegant">No products sold in range.</p>
        ) : (
          <div className="space-y-3">
            {topProducts.map((p) => (
              <div key={p.name}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-foreground truncate mr-2">{p.name}</span>
                  <span className="text-primary font-mono">×{p.count}</span>
                </div>
                <div className="h-1.5 bg-secondary rounded-sm overflow-hidden">
                  <div className="h-full gold-gradient" style={{ width: `${(p.count / maxTop) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recent orders */}
      <div className="bg-card border border-border rounded-sm overflow-hidden">
        <div className="flex items-center justify-between p-5 border-b border-border">
          <h2 className="font-display text-xl text-foreground">Recent Orders</h2>
          <Link to="/admin/orders" className="text-xs font-body uppercase tracking-widest text-primary hover:text-primary/80 flex items-center gap-1">
            View all <ArrowUpRight className="w-3 h-3" />
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-secondary/30">
              <tr className="text-left text-xs font-body uppercase tracking-widest text-muted-foreground">
                <th className="px-5 py-3">Order</th>
                <th className="px-5 py-3">Customer</th>
                <th className="px-5 py-3">Total</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 hidden md:table-cell">Date</th>
              </tr>
            </thead>
            <tbody>
              {recent.length === 0 && !loading && (
                <tr>
                  <td colSpan={5} className="px-5 py-12 text-center text-muted-foreground font-elegant">
                    No orders yet.
                  </td>
                </tr>
              )}
              {recent.map((o) => (
                <tr key={o.id} className="border-t border-border hover:bg-secondary/20 transition-colors">
                  <td className="px-5 py-3">
                    <Link to={`/admin/orders/${o.id}`} className="text-primary font-mono text-xs">
                      {o.order_number}
                    </Link>
                  </td>
                  <td className="px-5 py-3 text-foreground">{o.customer_name}</td>
                  <td className="px-5 py-3 text-foreground">KSh {Number(o.total).toLocaleString()}</td>
                  <td className="px-5 py-3">
                    <span className={`inline-block px-2 py-0.5 text-[10px] uppercase tracking-widest border rounded-sm ${statusColor[o.status]}`}>
                      {o.status}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-muted-foreground text-xs hidden md:table-cell">
                    {format(new Date(o.created_at), "MMM d, HH:mm")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
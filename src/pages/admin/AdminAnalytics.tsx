import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

const AdminAnalytics = () => {
  const [byStatus, setByStatus] = useState<Record<string, number>>({});
  const [topProducts, setTopProducts] = useState<{ name: string; count: number }[]>([]);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [avgOrder, setAvgOrder] = useState(0);
  const [orderCount, setOrderCount] = useState(0);

  useEffect(() => {
    (async () => {
      const { data: orders } = await supabase.from("orders").select("status,total,items,payment_status");
      const all = orders ?? [];
      const statusMap: Record<string, number> = {};
      const productMap: Record<string, number> = {};
      let revenue = 0;
      for (const o of all) {
        statusMap[o.status] = (statusMap[o.status] ?? 0) + 1;
        if (o.payment_status === "paid") revenue += Number(o.total);
        const items = Array.isArray(o.items) ? (o.items as any[]) : [];
        for (const it of items) {
          productMap[it.name] = (productMap[it.name] ?? 0) + (it.quantity ?? 1);
        }
      }
      setByStatus(statusMap);
      setTotalRevenue(revenue);
      setOrderCount(all.length);
      setAvgOrder(all.length ? all.reduce((s, o) => s + Number(o.total), 0) / all.length : 0);
      setTopProducts(
        Object.entries(productMap).map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count).slice(0, 8)
      );
    })();
  }, []);

  const maxStatus = Math.max(1, ...Object.values(byStatus));

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl md:text-4xl gold-gradient-text">Analytics</h1>
        <div className="h-px gold-gradient w-16 mt-2" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { label: "Total Orders", value: orderCount },
          { label: "Revenue (Paid)", value: `KSh ${totalRevenue.toLocaleString()}` },
          { label: "Avg. Order Value", value: `KSh ${Math.round(avgOrder).toLocaleString()}` },
        ].map((c) => (
          <div key={c.label} className="bg-card border border-border p-5 rounded-sm">
            <p className="font-elegant text-xs text-muted-foreground uppercase tracking-widest">{c.label}</p>
            <p className="font-display text-3xl text-foreground mt-2">{c.value}</p>
          </div>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div className="bg-card border border-border p-5 rounded-sm">
          <h3 className="font-display text-xl mb-4">Orders by Status</h3>
          <div className="space-y-3">
            {Object.entries(byStatus).map(([status, count]) => (
              <div key={status}>
                <div className="flex justify-between text-xs uppercase tracking-widest mb-1">
                  <span className="text-muted-foreground">{status}</span>
                  <span className="text-foreground">{count}</span>
                </div>
                <div className="h-2 bg-secondary rounded-sm overflow-hidden">
                  <div className="h-full gold-gradient" style={{ width: `${(count / maxStatus) * 100}%` }} />
                </div>
              </div>
            ))}
            {Object.keys(byStatus).length === 0 && <p className="text-muted-foreground text-sm">No data yet.</p>}
          </div>
        </div>

        <div className="bg-card border border-border p-5 rounded-sm">
          <h3 className="font-display text-xl mb-4">Most Ordered</h3>
          <div className="space-y-2">
            {topProducts.map((p) => (
              <div key={p.name} className="flex justify-between items-center py-2 border-b border-border last:border-0">
                <span className="text-sm text-foreground truncate mr-2">{p.name}</span>
                <span className="text-primary text-sm font-mono">×{p.count}</span>
              </div>
            ))}
            {topProducts.length === 0 && <p className="text-muted-foreground text-sm">No data yet.</p>}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminAnalytics;
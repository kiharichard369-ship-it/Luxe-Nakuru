import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";

interface Product {
  id: string;
  name: string;
  price: number;
  images: string[];
  collection: string | null;
  stock: number;
}

const formatKsh = (n: number) => `KSh ${n.toLocaleString("en-KE")}`;

const Shop = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase
      .from("products")
      .select("id, name, price, images, collection, stock")
      .eq("is_active", true)
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        if (data) setProducts(data as Product[]);
        setLoading(false);
      });
  }, []);

  return (
    <div className="min-h-screen py-12 px-4">
      <div className="container mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-12">
          <p className="font-body text-xs uppercase tracking-[0.3em] text-primary mb-3">Browse</p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-foreground">Shop All</h1>
          <div className="h-px gold-gradient w-24 mt-6" />
        </motion.div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 lg:gap-6">
          {loading
            ? Array.from({ length: 8 }).map((_, i) => (
                <div key={i}>
                  <div className="aspect-[3/4] bg-secondary rounded-sm gold-shimmer mb-3" />
                  <div className="h-4 w-32 bg-secondary gold-shimmer rounded" />
                </div>
              ))
            : products.map((p) => (
                <Link to={`/product/${p.id}`} key={p.id} className="group">
                  <div className="aspect-[3/4] bg-secondary rounded-sm overflow-hidden mb-3">
                    {p.images?.[0] ? (
                      <img
                        src={p.images[0]}
                        alt={p.name}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    ) : (
                      <div className="w-full h-full gold-shimmer" />
                    )}
                  </div>
                  {p.collection && (
                    <p className="font-body text-xs text-muted-foreground uppercase tracking-wider">{p.collection}</p>
                  )}
                  <p className="font-display text-lg text-foreground group-hover:text-primary transition-colors">
                    {p.name}
                  </p>
                  <p className="font-elegant text-base text-primary mt-1">{formatKsh(p.price)}</p>
                </Link>
              ))}
        </div>

        {!loading && products.length === 0 && (
          <p className="text-center text-muted-foreground py-16 font-body">No products yet.</p>
        )}
      </div>
    </div>
  );
};

export default Shop;

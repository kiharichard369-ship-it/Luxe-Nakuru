import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { getCategoryBySlug } from "@/config/categories";
import BackdropImage from "@/components/BackdropImage";
import Seo from "@/components/Seo";

interface Product {
  id: string;
  name: string;
  price: number;
  images: string[];
  collection: string | null;
  is_new_arrival: boolean;
  tags: string[] | null;
}

const formatKsh = (n: number) => `KSh ${n.toLocaleString("en-KE")}`;

const CollectionDetail = () => {
  const { slug } = useParams();
  const category = getCategoryBySlug(slug);
  const fallbackTitle = slug?.split("-").map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(" ") || "Collection";

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);

    // Fetch all active products and filter client-side. The catalog is small,
    // and this lets us match across `collection`, `tags`, and `is_new_arrival`
    // without complex OR queries.
    supabase
      .from("products")
      .select("id, name, price, images, collection, is_new_arrival, tags")
      .eq("is_active", true)
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        if (!active || !data) return;
        const all = data as Product[];
        let filtered: Product[] = all;

        if (category) {
          if (category.slug === "new-arrivals") {
            filtered = all.filter((p) => p.is_new_arrival);
          } else {
            const needles = category.match.map((m) => m.toLowerCase());
            filtered = all.filter((p) => {
              const haystack = [
                p.collection ?? "",
                ...(p.tags ?? []),
              ].join(" ").toLowerCase();
              return needles.some((n) => haystack.includes(n));
            });
          }
        }

        setProducts(filtered);
        setLoading(false);
      });

    return () => { active = false; };
  }, [slug, category]);

  return (
    <>
    {category && (
      <Seo
        title={category.name}
        description={category.seoDescription}
        canonicalPath={`/collections/${category.slug}`}
        image={category.image}
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: `${category.name} | Luxe Nakuru`,
          description: category.seoDescription,
          numberOfItems: products.length,
        }}
      />
    )}
    <div className="min-h-screen py-12 px-4">
      <div className="container mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative mb-12 rounded-sm overflow-hidden border border-border/40"
        >
          {category?.image && (
            <>
              <BackdropImage
                src={category.image}
                blur={category.blur}
                width={1280}
                height={720}
                priority
                className="opacity-50"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-background via-background/80 to-background/20" />
              <div className="absolute inset-0 grain-overlay" />
            </>
          )}
          <div className="relative z-10 px-6 sm:px-10 py-12 sm:py-20 min-h-[14rem]">
            <p className="font-body text-xs uppercase tracking-[0.3em] text-primary mb-3">
              {category ? `${category.numeral} — Edit` : "Collection"}
            </p>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-foreground">
              {category?.name ?? fallbackTitle}
            </h1>
            {category && (
              <p className="font-elegant italic text-lg text-muted-foreground mt-3 max-w-xl">
                {category.tagline}
              </p>
            )}
            <div className="h-px gold-gradient w-24 mt-6" />
          </div>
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
          <div className="text-center py-20">
            <p className="font-elegant italic text-xl text-muted-foreground mb-2">
              This edit is being curated.
            </p>
            <p className="font-body text-sm text-muted-foreground">
              New pieces arrive weekly — check back soon, or{" "}
              <Link to="/request" className="text-primary hover:underline">request an item</Link>.
            </p>
          </div>
        )}
      </div>
    </div>
    </>
  );
};

export default CollectionDetail;

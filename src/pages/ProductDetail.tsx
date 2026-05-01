import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { useCart } from "@/contexts/CartContext";
import { Button } from "@/components/ui/button";
import { ShoppingBag } from "lucide-react";
import Seo from "@/components/Seo";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { getCategoryByCollection } from "@/config/categories";
import { safePickImageUrl } from "@/lib/seoImage";

interface Product {
  id: string;
  name: string;
  description: string | null;
  price: number;
  images: string[];
  sizes: string[];
  collection: string | null;
  stock: number;
}

const formatKsh = (n: number) => `KSh ${n.toLocaleString("en-KE")}`;

const ProductDetail = () => {
  const { id } = useParams();
  const { addItem } = useCart();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [size, setSize] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    if (!id) return;
    supabase
      .from("products")
      .select("*")
      .eq("id", id)
      .maybeSingle()
      .then(({ data }) => {
        if (data) {
          setProduct(data as Product);
          if (data.sizes?.length) setSize(data.sizes[0]);
        }
        setLoading(false);
      });
  }, [id]);

  const handleAdd = async () => {
    if (!product) return;
    setAdding(true);
    await addItem(product.id, size ?? undefined, 1);
    setAdding(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen py-12 px-4">
        <div className="container mx-auto max-w-6xl grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div className="aspect-[3/4] bg-secondary gold-shimmer rounded-sm" />
          <div className="space-y-4">
            <div className="h-6 w-32 bg-secondary gold-shimmer rounded" />
            <div className="h-10 w-3/4 bg-secondary gold-shimmer rounded" />
            <div className="h-8 w-24 bg-secondary gold-shimmer rounded" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="font-display text-2xl text-foreground">Product not found</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-12 px-4">
      <div className="container mx-auto max-w-6xl">
        {(() => {
          const category = getCategoryByCollection(product.collection, undefined);
          const description =
            (product.description ?? `${product.name} — shop ${product.collection ?? "luxury fashion"} at Luxe Nakuru. ${formatKsh(product.price)}.`).slice(0, 160);
          const image = product.images?.[0];
          const canonical = `/product/${product.id}`;
          const origin = typeof window !== "undefined" ? window.location.origin : "";
          const absImage = safePickImageUrl(product.images, "product");
          const jsonLd: Record<string, unknown>[] = [
            {
              "@context": "https://schema.org",
              "@type": "Product",
              name: product.name,
              description,
              image: [absImage],
              sku: product.id,
              category: product.collection ?? undefined,
              brand: { "@type": "Brand", name: "Luxe Nakuru" },
              offers: {
                "@type": "Offer",
                price: product.price,
                priceCurrency: "KES",
                availability:
                  product.stock > 0
                    ? "https://schema.org/InStock"
                    : "https://schema.org/OutOfStock",
                url: `${origin}${canonical}`,
              },
            },
            {
              "@context": "https://schema.org",
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Home", item: `${origin}/` },
                { "@type": "ListItem", position: 2, name: "Collections", item: `${origin}/collections` },
                ...(category
                  ? [{
                      "@type": "ListItem",
                      position: 3,
                      name: category.name,
                      item: `${origin}/collections/${category.slug}`,
                    }]
                  : []),
                {
                  "@type": "ListItem",
                  position: category ? 4 : 3,
                  name: product.name,
                  item: `${origin}${canonical}`,
                },
              ],
            },
          ];
          return (
            <>
              <Seo
                title={product.name}
                description={description}
                canonicalPath={canonical}
                image={image}
                type="product"
                jsonLd={jsonLd}
              />
              <Breadcrumb className="mb-8">
                <BreadcrumbList>
                  <BreadcrumbItem>
                    <BreadcrumbLink asChild>
                      <Link to="/">Home</Link>
                    </BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <BreadcrumbLink asChild>
                      <Link to="/collections">Collections</Link>
                    </BreadcrumbLink>
                  </BreadcrumbItem>
                  {category && (
                    <>
                      <BreadcrumbSeparator />
                      <BreadcrumbItem>
                        <BreadcrumbLink asChild>
                          <Link to={`/collections/${category.slug}`}>{category.name}</Link>
                        </BreadcrumbLink>
                      </BreadcrumbItem>
                    </>
                  )}
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <BreadcrumbPage>{product.name}</BreadcrumbPage>
                  </BreadcrumbItem>
                </BreadcrumbList>
              </Breadcrumb>
            </>
          );
        })()}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div className="aspect-[3/4] bg-secondary rounded-sm overflow-hidden">
            {product.images?.[0] ? (
              <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full gold-shimmer" />
            )}
          </div>
          <div className="flex flex-col justify-center">
            {product.collection && (
              <p className="font-body text-xs uppercase tracking-[0.3em] text-primary mb-3">{product.collection}</p>
            )}
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-foreground mb-4">{product.name}</h1>
            <p className="font-elegant text-2xl text-primary mb-6">{formatKsh(product.price)}</p>
            {product.description && (
              <p className="font-body text-muted-foreground mb-8">{product.description}</p>
            )}

            {product.sizes?.length > 0 && (
              <div className="mb-8">
                <p className="font-body text-xs uppercase tracking-widest text-muted-foreground mb-3">Size</p>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((s) => (
                    <button
                      key={s}
                      onClick={() => setSize(s)}
                      className={`min-w-12 h-10 px-4 border font-body text-sm transition-colors ${
                        size === s
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border text-foreground hover:border-primary"
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <Button
              onClick={handleAdd}
              disabled={adding || product.stock === 0}
              className="bg-primary hover:bg-primary/90 text-primary-foreground h-12 font-body uppercase tracking-widest text-xs w-full sm:w-auto sm:px-12"
            >
              <ShoppingBag className="w-4 h-4 mr-2" />
              {product.stock === 0 ? "Sold Out" : adding ? "Adding..." : "Add to Bag"}
            </Button>

            <p className="text-xs text-muted-foreground font-body mt-3">
              {product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}
            </p>

            <div className="h-px gold-gradient w-24 mt-8" />
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default ProductDetail;

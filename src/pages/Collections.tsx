import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { categories } from "@/config/categories";
import BackdropImage from "@/components/BackdropImage";
import Seo from "@/components/Seo";

const Collections = () => (
  <>
    <Seo
      title="Collections & Edits"
      description="Eight curated departments at Luxe Nakuru — evening wear, ready-to-wear, shoes, bags, accessories and more. Sorted the way the world's most refined boutiques arrange their floors."
      canonicalPath="/collections"
      jsonLd={{
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        name: "Luxe Nakuru — Collections & Edits",
        hasPart: categories.map((c) => ({
          "@type": "CollectionPage",
          name: c.name,
          url: `/collections/${c.slug}`,
          description: c.seoDescription,
        })),
      }}
    />
    <div className="min-h-screen py-12 px-4">
    <div className="container mx-auto">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-12">
        <p className="font-body text-xs uppercase tracking-[0.3em] text-primary mb-3">Explore</p>
        <h1 className="font-display text-4xl sm:text-5xl font-bold text-foreground">Collections & Edits</h1>
        <p className="font-elegant italic text-lg text-muted-foreground mt-3 max-w-xl">
          Eight curated departments — sorted the way the world's most refined boutiques arrange their floors.
        </p>
        <div className="h-px gold-gradient w-24 mt-6" />
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">
        {categories.map((col, i) => (
          <motion.div
            key={col.slug}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06 }}
          >
            <Link
              to={`/collections/${col.slug}`}
              className="group block relative aspect-[4/5] bg-secondary rounded-sm overflow-hidden border border-border/40 hover:border-primary/50 transition-all duration-500"
            >
              <BackdropImage
                src={col.image}
                blur={col.blur}
                width={1024}
                height={1280}
                className="opacity-60 group-hover:opacity-80 group-hover:scale-105 transition-[opacity,transform] duration-[1200ms] ease-out"
              />
              <div className="absolute inset-0 bg-gradient-to-tr from-background via-background/70 to-background/10" />
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_hsl(43_50%_54%_/_0.18)_0%,_transparent_60%)] opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
              <div className="absolute inset-0 grain-overlay" />
              <span className="absolute -bottom-6 -right-2 font-elegant font-light text-[14rem] text-primary/10 group-hover:text-primary/25 transition-colors duration-700 select-none leading-none pointer-events-none">
                  {col.numeral}
                </span>
              <div className="relative z-10 h-full p-6 lg:p-8 flex flex-col justify-between">
                <div className="flex items-start justify-between">
                  <span className="font-body text-[10px] uppercase tracking-[0.3em] text-primary">
                    {col.numeral} — Edit
                  </span>
                  <ArrowUpRight className="w-4 h-4 text-primary/60 group-hover:text-primary group-hover:-translate-y-0.5 group-hover:translate-x-0.5 transition-all duration-500" />
                </div>
                <div>
                  <h2 className="font-display text-2xl lg:text-3xl text-foreground">{col.name}</h2>
                  <p className="font-elegant italic text-base text-muted-foreground mt-2">{col.tagline}</p>
                  <div className="h-px bg-primary/40 w-8 mt-4 group-hover:w-20 group-hover:bg-primary transition-all duration-500" />
                </div>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  </div>
  </>
);

export default Collections;

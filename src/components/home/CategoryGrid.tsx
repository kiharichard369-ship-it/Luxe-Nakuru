import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { categories } from "@/config/categories";
import BackdropImage from "@/components/BackdropImage";

// Editorial, asymmetric category grid for the home page.
// "feature" tiles span 2 columns on lg+, the rest occupy 1 — creating the
// staggered rhythm typical of high-end boutiques (Net-a-Porter, SSENSE).
const CategoryGrid = () => {
  return (
    <section className="py-24 px-4 bg-secondary/30">
      <div className="container mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="flex flex-col sm:flex-row sm:items-end sm:justify-between mb-12 gap-6"
        >
          <div>
            <p className="font-body text-xs uppercase tracking-[0.3em] text-primary mb-3">
              The Edit
            </p>
            <h2 className="font-display text-4xl sm:text-5xl font-bold text-foreground">
              Shop by Category
            </h2>
            <div className="h-px gold-gradient w-24 mt-6" />
          </div>
          <p className="font-elegant italic text-lg text-muted-foreground max-w-sm">
            A considered selection — from runway-ready evening wear to the everyday essentials of a polished wardrobe.
          </p>
        </motion.div>

        <div className="grid grid-cols-2 lg:grid-cols-4 auto-rows-[14rem] sm:auto-rows-[16rem] lg:auto-rows-[18rem] gap-3 lg:gap-4">
          {categories.map((cat, i) => {
            const isFeature = cat.size === "feature";
            return (
              <motion.div
                key={cat.slug}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ delay: i * 0.05, duration: 0.6, ease: "easeOut" }}
                className={isFeature ? "col-span-2" : "col-span-1"}
              >
                <Link
                  to={`/collections/${cat.slug}`}
                  className="group relative block w-full h-full overflow-hidden rounded-sm border border-border/40 hover:border-primary/50 transition-colors duration-500"
                  aria-label={`Shop ${cat.name}`}
                >
                  {/* Editorial backdrop image with blur placeholder */}
                  <BackdropImage
                    src={cat.image}
                    blur={cat.blur}
                    width={1024}
                    height={1280}
                    className="opacity-60 group-hover:opacity-80 group-hover:scale-105 transition-[opacity,transform] duration-[1200ms] ease-out"
                  />
                  {/* Legibility scrim — dark from bottom-left where text sits */}
                  <div className="absolute inset-0 bg-gradient-to-tr from-background via-background/70 to-background/10" />
                  {/* Gold glow on hover */}
                  <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_hsl(43_50%_54%_/_0.18)_0%,_transparent_60%)] opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                  <div className="absolute inset-0 grain-overlay" />

                  {/* Numeral watermark */}
                  <span
                    className="absolute -bottom-6 -right-2 font-elegant font-light text-primary/10 group-hover:text-primary/25 transition-colors duration-700 select-none leading-none pointer-events-none"
                    style={{ fontSize: isFeature ? "16rem" : "12rem" }}
                  >
                    {cat.numeral}
                  </span>

                  {/* Content */}
                  <div className="relative z-10 h-full p-6 lg:p-8 flex flex-col justify-between">
                    <div className="flex items-start justify-between">
                      <span className="font-body text-[10px] uppercase tracking-[0.3em] text-primary">
                        {cat.numeral} — Edit
                      </span>
                      <ArrowUpRight className="w-4 h-4 text-primary/60 group-hover:text-primary group-hover:-translate-y-0.5 group-hover:translate-x-0.5 transition-all duration-500" />
                    </div>

                    <div>
                      <h3
                        className={`font-display text-foreground leading-tight ${
                          isFeature ? "text-2xl sm:text-3xl lg:text-4xl" : "text-xl lg:text-2xl"
                        }`}
                      >
                        {cat.name}
                      </h3>
                      <p className="font-elegant italic text-sm lg:text-base text-muted-foreground mt-2">
                        {cat.tagline}
                      </p>
                      <div className="h-px bg-primary/40 w-8 mt-4 group-hover:w-20 group-hover:bg-primary transition-all duration-500" />
                    </div>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default CategoryGrid;
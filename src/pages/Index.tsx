import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import heroBg from "@/assets/hero-bg.jpg";
import CategoryGrid from "@/components/home/CategoryGrid";
import Seo from "@/components/Seo";
import { categories } from "@/config/categories";

const Index = () => {
  return (
    <div>
      <Seo
        title="Luxe Nakuru — Dressed for the Bold"
        description="Curated luxury fashion in Nakuru — evening wear, ready-to-wear, shoes, bags and accessories from the world's most refined boutiques, delivered to your door."
        canonicalPath="/"
        image={heroBg}
        jsonLd={[
          {
            "@context": "https://schema.org",
            "@type": "Store",
            name: "Luxe Nakuru",
            description: "Luxury fashion boutique based in Nakuru, Kenya.",
            address: { "@type": "PostalAddress", addressLocality: "Nakuru", addressCountry: "KE" },
          },
          {
            "@context": "https://schema.org",
            "@type": "ItemList",
            name: "Shop by Category",
            itemListElement: categories.map((c, i) => ({
              "@type": "ListItem",
              position: i + 1,
              name: c.name,
              url: `/collections/${c.slug}`,
            })),
          },
        ]}
      />
      {/* Hero */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden grain-overlay">
        {/* Background image */}
        <div className="absolute inset-0">
          <img
            src={heroBg}
            alt="Luxury fashion editorial"
            className="w-full h-full object-cover opacity-40"
            width={1920}
            height={1080}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-background/60 via-background/40 to-background" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_hsl(43_50%_54%_/_0.08)_0%,_transparent_70%)]" />
        </div>

        {/* LUXE watermark */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-0">
          <span className="font-display text-[20vw] font-black text-primary/[0.03] tracking-widest select-none">
            LUXE
          </span>
        </div>

        {/* Content */}
        <div className="relative z-10 text-center px-4 max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            <p className="font-body text-xs uppercase tracking-[0.3em] text-primary mb-6">
              Nakuru's Premier Fashion Destination
            </p>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="font-display text-5xl sm:text-7xl lg:text-8xl font-bold leading-[0.9] mb-8"
          >
            <span className="gold-gradient-text">Dressed</span>
            <br />
            <span className="text-foreground">for the</span>
            <br />
            <span className="font-elegant italic text-primary font-light">bold.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="font-elegant text-xl sm:text-2xl text-muted-foreground italic mb-10 max-w-lg mx-auto"
          >
            Curated luxury fashion — from the runway to your doorstep in Nakuru
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.8 }}
            className="flex flex-col sm:flex-row gap-4 justify-center"
          >
            <Button asChild size="lg" className="gold-gradient text-primary-foreground font-body uppercase tracking-wider text-sm hover:opacity-90 transition-opacity">
              <Link to="/shop">
                Shop Collection
                <ArrowRight className="ml-2 w-4 h-4" />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="border-primary/30 text-primary hover:bg-primary/10 font-body uppercase tracking-wider text-sm">
              <Link to="/request">
                <Sparkles className="mr-2 w-4 h-4" />
                Request an Item
              </Link>
            </Button>
          </motion.div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10"
        >
          <div className="w-px h-12 bg-gradient-to-b from-primary/60 to-transparent" />
        </motion.div>
      </section>

      {/* New Arrivals */}
      <section className="py-24 px-4">
        <div className="container mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <p className="font-body text-xs uppercase tracking-[0.3em] text-primary mb-3">Just Dropped</p>
            <h2 className="font-display text-4xl sm:text-5xl font-bold text-foreground">New Arrivals</h2>
            <div className="h-px gold-gradient w-24 mx-auto mt-6" />
          </motion.div>

          {/* Placeholder grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
            {[1, 2, 3, 4].map((i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="group cursor-pointer"
              >
                <div className="aspect-[3/4] bg-secondary rounded-sm overflow-hidden mb-3 gold-shimmer" />
                <p className="font-body text-xs text-muted-foreground uppercase tracking-wider">Coming Soon</p>
                <p className="font-display text-lg text-foreground">Product {i}</p>
                <p className="font-body text-sm text-primary mt-1">KSh 0</p>
              </motion.div>
            ))}
          </div>

          <div className="text-center mt-12">
            <Button asChild variant="outline" className="border-primary/30 text-primary hover:bg-primary/10 font-body uppercase tracking-wider text-sm">
              <Link to="/shop">View All <ArrowRight className="ml-2 w-4 h-4" /></Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Shop by Collection */}
      <CategoryGrid />

      {/* Request Item CTA */}
      <section className="relative py-20 overflow-hidden">
        <div className="absolute inset-0 gold-gradient opacity-10" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_hsl(43_50%_54%_/_0.15)_0%,_transparent_70%)]" />
        <div className="relative container mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <Sparkles className="w-8 h-8 text-primary mx-auto mb-4" />
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-foreground mb-4">
              Can't Find What You're Looking For?
            </h2>
            <p className="font-elegant text-lg text-muted-foreground italic mb-8 max-w-md mx-auto">
              Tell us what you need and we'll source it for you — the Luxe way.
            </p>
            <Button asChild size="lg" className="gold-gradient text-primary-foreground font-body uppercase tracking-wider text-sm hover:opacity-90">
              <Link to="/request">
                Request an Item
                <ArrowRight className="ml-2 w-4 h-4" />
              </Link>
            </Button>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default Index;

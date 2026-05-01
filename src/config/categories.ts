import catNewArrivals from "@/assets/cat-new-arrivals.webp";
import catEveningWear from "@/assets/cat-evening-wear.webp";
import catReadyToWear from "@/assets/cat-ready-to-wear.webp";
import catStreetLuxe from "@/assets/cat-street-luxe.webp";
import catShoes from "@/assets/cat-shoes.webp";
import catBags from "@/assets/cat-bags.webp";
import catAccessories from "@/assets/cat-accessories.webp";
import catSignatureEdit from "@/assets/cat-signature-edit.webp";
import blurMap from "@/assets/cat-blur.json";

// Curated boutique categories — modeled on Net-a-Porter / SSENSE / MatchesFashion taxonomy,
// adapted for Luxe Nakuru's editorial direction. Used by the home grid, Collections page,
// and CollectionDetail header so sorting stays consistent everywhere.

export type Category = {
  slug: string;
  name: string;
  numeral: string;
  tagline: string;
  // Short, SEO-friendly description used as <meta name="description">.
  seoDescription: string;
  // Filter hint used when querying products by collection.
  // Matches against the `collection` text column (case-insensitive contains).
  match: string[];
  // Visual weight in the asymmetric home grid: "feature" spans 2 cols on desktop.
  size?: "feature" | "regular";
  // Editorial backdrop used on category tiles and detail headers.
  image: string;
  // Tiny base64 blur used as an LQIP placeholder while the WebP loads.
  blur: string;
};

export const categories: Category[] = [
  {
    slug: "new-arrivals",
    name: "New Arrivals",
    numeral: "I",
    tagline: "Just landed in Nakuru",
    seoDescription: "Shop the latest luxury fashion arrivals at Luxe Nakuru — curated evening wear, ready-to-wear and accessories, just landed.",
    match: ["new"],
    size: "feature",
    image: catNewArrivals,
    blur: blurMap["new-arrivals"],
  },
  {
    slug: "evening-wear",
    name: "Evening Wear",
    numeral: "II",
    tagline: "After-dark elegance",
    seoDescription: "Elegant evening wear in Nakuru — silk gowns, cocktail dresses and after-dark essentials. Curated by Luxe Nakuru.",
    match: ["evening", "gown", "dress"],
    image: catEveningWear,
    blur: blurMap["evening-wear"],
  },
  {
    slug: "ready-to-wear",
    name: "Ready to Wear",
    numeral: "III",
    tagline: "Daywear, refined",
    seoDescription: "Refined ready-to-wear from Luxe Nakuru — knitwear, tailoring and elevated daywear delivered across Kenya.",
    match: ["ready", "rtw", "daywear"],
    image: catReadyToWear,
    blur: blurMap["ready-to-wear"],
  },
  {
    slug: "street-luxe",
    name: "Street Luxe",
    numeral: "IV",
    tagline: "Elevated everyday",
    seoDescription: "Street-luxe staples in Nakuru — leather, denim and statement outerwear for the elevated everyday.",
    match: ["street", "luxe"],
    image: catStreetLuxe,
    blur: blurMap["street-luxe"],
  },
  {
    slug: "shoes",
    name: "Shoes",
    numeral: "V",
    tagline: "Heels, flats & sneakers",
    seoDescription: "Designer shoes in Nakuru — heels, flats, boots and sneakers from Luxe Nakuru's curated edit.",
    match: ["shoe", "heel", "sneaker", "boot"],
    image: catShoes,
    blur: blurMap["shoes"],
  },
  {
    slug: "bags",
    name: "Bags",
    numeral: "VI",
    tagline: "Carryalls & clutches",
    seoDescription: "Luxury handbags, totes and clutches in Nakuru — refined leathers and timeless silhouettes from Luxe Nakuru.",
    match: ["bag", "clutch", "tote"],
    image: catBags,
    blur: blurMap["bags"],
  },
  {
    slug: "accessories",
    name: "Accessories",
    numeral: "VII",
    tagline: "Jewellery, scarves, eyewear",
    seoDescription: "Fine accessories in Nakuru — gold jewellery, silk scarves and luxury eyewear from Luxe Nakuru.",
    match: ["accessor", "jewel", "scarf", "eyewear"],
    image: catAccessories,
    blur: blurMap["accessories"],
  },
  {
    slug: "signature-edit",
    name: "The Signature Edit",
    numeral: "VIII",
    tagline: "Curated by Luxe",
    seoDescription: "The Signature Edit — Luxe Nakuru's most coveted pieces, hand-picked for the bold.",
    match: ["signature"],
    size: "feature",
    image: catSignatureEdit,
    blur: blurMap["signature-edit"],
  },
];

export const getCategoryBySlug = (slug?: string) =>
  categories.find((c) => c.slug === slug);

// Find the best-matching category for a product's `collection` text or tags.
// Used by ProductDetail breadcrumbs/SEO so a product's category links back to
// the right department page even when the collection name isn't an exact slug.
export const getCategoryByCollection = (
  collection?: string | null,
  tags?: string[] | null,
): Category | undefined => {
  const haystack = [collection ?? "", ...(tags ?? [])].join(" ").toLowerCase();
  if (!haystack.trim()) return undefined;
  return categories.find((c) => c.match.some((m) => haystack.includes(m)));
};

import { Helmet } from "react-helmet-async";
import { safeImageUrl } from "@/lib/seoImage";

// Lightweight SEO helper. Sets <title>, meta description, canonical,
// and Open Graph / Twitter Card tags. Optionally emits JSON-LD.

export type SeoProps = {
  title: string;
  description: string;
  canonicalPath?: string;     // e.g. "/collections/shoes"
  image?: string;             // absolute or root-relative
  type?: "website" | "article" | "product";
  jsonLd?: Record<string, unknown> | Record<string, unknown>[];
};

const SITE_NAME = "Luxe Nakuru";
const DEFAULT_ORIGIN =
  typeof window !== "undefined" ? window.location.origin : "";

const Seo = ({
  title,
  description,
  canonicalPath,
  image,
  type = "website",
  jsonLd,
}: SeoProps) => {
  const fullTitle = title.includes(SITE_NAME) ? title : `${title} | ${SITE_NAME}`;
  const url = canonicalPath ? `${DEFAULT_ORIGIN}${canonicalPath}` : DEFAULT_ORIGIN;
  // Always emit a validated, absolute image URL — falls back to the branded
  // OG default when the supplied image is missing or invalid. Invalid URLs
  // are logged (once) so issues surface in dev/staging before production.
  const absImage = safeImageUrl(image, "og");

  return (
    <Helmet>
      <title>{fullTitle.slice(0, 60)}</title>
      <meta name="description" content={description.slice(0, 160)} />
      {canonicalPath && <link rel="canonical" href={url} />}

      {/* Open Graph */}
      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:type" content={type} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description.slice(0, 160)} />
      {url && <meta property="og:url" content={url} />}
      {absImage && <meta property="og:image" content={absImage} />}

      {/* Twitter */}
      <meta name="twitter:card" content={absImage ? "summary_large_image" : "summary"} />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description.slice(0, 160)} />
      {absImage && <meta name="twitter:image" content={absImage} />}

      {jsonLd && (
        <script type="application/ld+json">
          {JSON.stringify(jsonLd)}
        </script>
      )}
    </Helmet>
  );
};

export default Seo;
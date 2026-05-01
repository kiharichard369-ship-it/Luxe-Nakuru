import { useState } from "react";

// Lazy-loaded backdrop with a base64 LQIP placeholder behind it.
// The blurred placeholder paints instantly; the WebP fades in once decoded.

type Props = {
  src: string;
  blur: string;
  alt?: string;
  className?: string;
  width?: number;
  height?: number;
  /** When true, eagerly load (use for above-the-fold hero backdrops). */
  priority?: boolean;
};

const BackdropImage = ({
  src,
  blur,
  alt = "",
  className = "",
  width,
  height,
  priority = false,
}: Props) => {
  const [loaded, setLoaded] = useState(false);

  return (
    <>
      {/* LQIP placeholder — paints instantly, blurred */}
      <div
        aria-hidden="true"
        className={`absolute inset-0 bg-cover bg-center transition-opacity duration-700 ${
          loaded ? "opacity-0" : "opacity-100"
        } ${className}`}
        style={{
          backgroundImage: `url(${blur})`,
          filter: "blur(20px)",
          transform: "scale(1.1)",
        }}
      />
      <img
        src={src}
        alt={alt}
        aria-hidden={alt === "" ? "true" : undefined}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        fetchPriority={priority ? "high" : "auto"}
        width={width}
        height={height}
        onLoad={() => setLoaded(true)}
        className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ${
          loaded ? "opacity-100" : "opacity-0"
        } ${className}`}
      />
    </>
  );
};

export default BackdropImage;
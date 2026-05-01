import ogDefault from "@/assets/og-default.jpg";

// Resolve a possibly-relative or missing image path to a fully-qualified URL
// suitable for Open Graph / Twitter cards and JSON-LD `image` fields.
// Falls back to a branded default placeholder when no image is available.

export const DEFAULT_OG_IMAGE = ogDefault;

const getOrigin = () =>
  typeof window !== "undefined" ? window.location.origin : "";

// Allowed image extensions for OG / Twitter / JSON-LD images.
// Crawlers (Facebook, Twitter, Google) reject SVG and unknown formats.
const VALID_IMAGE_EXT = /\.(jpe?g|png|webp|gif)(\?.*)?$/i;
const SUSPICIOUS_PATTERNS = [
  /^data:/i,        // inline data URIs are too large for OG
  /^blob:/i,        // blob URLs are session-bound
  /localhost/i,     // never ship localhost URLs
  /127\.0\.0\.1/,
  /undefined|null/i,
];

const warned = new Set<string>();

export type SeoImageWarning = {
  id: string;
  reason: string;
  context: string;
  value: string;
  at: number;
};

const MAX_WARNINGS = 50;
const warnings: SeoImageWarning[] = [];
const listeners = new Set<(items: SeoImageWarning[]) => void>();

const emit = () => listeners.forEach((l) => l([...warnings]));

export const getSeoImageWarnings = (): SeoImageWarning[] => [...warnings];

export const subscribeSeoImageWarnings = (
  fn: (items: SeoImageWarning[]) => void,
): (() => void) => {
  listeners.add(fn);
  fn([...warnings]);
  return () => {
    listeners.delete(fn);
  };
};

export const clearSeoImageWarnings = () => {
  warnings.length = 0;
  emit();
};

const warnOnce = (
  key: string,
  message: string,
  value: unknown,
  context: string,
) => {
  if (warned.has(key)) return;
  warned.add(key);
  // eslint-disable-next-line no-console
  console.warn(`[SEO image] ${message}`, value);
  warnings.unshift({
    id: `${Date.now()}-${key}`,
    reason: message,
    context,
    value: typeof value === "string" ? value : JSON.stringify(value ?? ""),
    at: Date.now(),
  });
  if (warnings.length > MAX_WARNINGS) warnings.length = MAX_WARNINGS;
  emit();
};

/**
 * Validate a resolved image URL. Returns the URL if it passes all checks,
 * otherwise logs a warning (once per offending value) and returns the
 * branded fallback so broken social cards never reach production.
 */
export const validateImageUrl = (url: string, context = "image"): string => {
  if (!url || typeof url !== "string") {
    warnOnce(`empty:${context}`, `Empty ${context} URL — using fallback.`, url, context);
    return toAbsoluteImageUrl(null);
  }

  for (const pattern of SUSPICIOUS_PATTERNS) {
    if (pattern.test(url)) {
      warnOnce(
        `suspicious:${url}`,
        `Suspicious ${context} URL rejected — using fallback.`,
        url,
        context,
      );
      return toAbsoluteImageUrl(null);
    }
  }

  // Must be absolute http(s) for crawlers.
  if (!/^https?:\/\//i.test(url)) {
    warnOnce(
      `relative:${url}`,
      `Non-absolute ${context} URL — using fallback.`,
      url,
      context,
    );
    return toAbsoluteImageUrl(null);
  }

  // Must have a recognisable image extension.
  if (!VALID_IMAGE_EXT.test(url)) {
    warnOnce(
      `ext:${url}`,
      `Unrecognised ${context} image extension — using fallback.`,
      url,
      context,
    );
    return toAbsoluteImageUrl(null);
  }

  // Final structural check.
  try {
    // eslint-disable-next-line no-new
    new URL(url);
  } catch {
    warnOnce(`malformed:${url}`, `Malformed ${context} URL — using fallback.`, url, context);
    return toAbsoluteImageUrl(null);
  }

  return url;
};

/** Convert a single image path to an absolute URL, or return the OG fallback. */
export const toAbsoluteImageUrl = (image?: string | null): string => {
  const origin = getOrigin();
  const src = image && image.trim().length > 0 ? image : DEFAULT_OG_IMAGE;
  if (/^https?:\/\//i.test(src)) return src;
  if (src.startsWith("//")) return `https:${src}`;
  if (src.startsWith("/")) return `${origin}${src}`;
  // Bundled asset import (e.g. "/assets/og-default-abc.jpg" after Vite hashing)
  // or a bare filename — prefix with origin.
  return `${origin}${src.startsWith("/") ? "" : "/"}${src}`.replace(
    /([^:]\/)\/+/g,
    "$1",
  );
};

/** Pick the first usable image from a list and return an absolute URL. */
export const pickAbsoluteImageUrl = (images?: (string | null | undefined)[] | null): string => {
  const first = images?.find((i): i is string => typeof i === "string" && i.trim().length > 0);
  return toAbsoluteImageUrl(first);
};

/** Resolve + validate in one step. Use for OG / JSON-LD image fields. */
export const safeImageUrl = (
  image?: string | null,
  context = "og",
): string => validateImageUrl(toAbsoluteImageUrl(image), context);

/** Pick first usable, then validate. */
export const safePickImageUrl = (
  images?: (string | null | undefined)[] | null,
  context = "og",
): string => validateImageUrl(pickAbsoluteImageUrl(images), context);
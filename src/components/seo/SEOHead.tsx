import { Helmet } from 'react-helmet-async';

interface SEOHeadProps {
  title?: string;
  description?: string;
  image?: string;
  url?: string;
  type?: 'website' | 'product' | 'article';
  price?: number;
  currency?: string;
  /** Keep the page out of search results (e.g. "not found" pages). */
  noindex?: boolean;
}

const SITE_NAME = 'Mystamoura';
const DEFAULT_DESCRIPTION = 'Discover luxury fragrances at Mystamoura. Premium perfumes crafted with the finest ingredients for an unforgettable sensory experience.';
const SITE_URL = 'https://mystamoura.in';
const DEFAULT_IMAGE = `${SITE_URL}/og-image.jpg`;

/** One clean line for meta descriptions: no line breaks, about 160 characters. */
export function toMetaDescription(text: string | null | undefined, max = 158): string {
  const t = String(text ?? '').replace(/\s+/g, ' ').trim();
  return t.length > max ? `${t.slice(0, max - 1).replace(/\s+\S*$/, '')}…` : t;
}

/**
 * Page title, description, canonical and social preview tags.
 *
 * index.html (and the prerendered pages built from it) carry the same tags
 * marked data-rh="true", so react-helmet-async replaces them on load instead
 * of adding a second copy.
 */
export function SEOHead({
  title,
  description,
  image = DEFAULT_IMAGE,
  url,
  type = 'website',
  price,
  currency = 'INR',
  noindex = false,
}: SEOHeadProps) {
  const fullTitle = title ? `${title} | ${SITE_NAME}` : SITE_NAME;
  const metaDescription = toMetaDescription(description) || DEFAULT_DESCRIPTION;
  const currentUrl = url || (typeof window !== 'undefined' ? `${SITE_URL}${window.location.pathname}` : SITE_URL);
  const imageUrl = /^https?:\/\//i.test(image) ? image : `${SITE_URL}/${image.replace(/^\//, '')}`;
  const robots = noindex ? 'noindex, follow' : 'index, follow';

  return (
    <Helmet>
      {/* Primary Meta Tags */}
      <title>{fullTitle}</title>
      <meta name="description" content={metaDescription} />

      {/* Open Graph / Facebook */}
      <meta property="og:type" content={type} />
      <meta property="og:url" content={currentUrl} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={metaDescription} />
      <meta property="og:image" content={imageUrl} />
      <meta property="og:site_name" content={SITE_NAME} />

      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={metaDescription} />
      <meta name="twitter:image" content={imageUrl} />

      {/* Product-specific meta (for e-commerce) */}
      {type === 'product' && price ? <meta property="product:price:amount" content={price.toString()} /> : null}
      {type === 'product' && price ? <meta property="product:price:currency" content={currency} /> : null}

      {/* Additional SEO */}
      <meta name="robots" content={robots} />
      {!noindex && <link rel="canonical" href={currentUrl} />}
    </Helmet>
  );
}

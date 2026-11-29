import Image from "next/image";

/**
 * Image for admin-managed media. Site-relative paths go through next/image optimisation
 * (AVIF/WebP, responsive sizes); external URLs are rendered lazily as plain <img>.
 * The parent element must be positioned (relative) and sized.
 */
export function MediaImage({
  src,
  alt,
  className = "object-cover",
  sizes = "(min-width: 1024px) 50vw, 100vw",
  priority = false,
}: {
  src: string;
  alt: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
}) {
  if (src.startsWith("/")) {
    return <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className={className} />;
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      className={`absolute inset-0 h-full w-full ${className}`}
    />
  );
}

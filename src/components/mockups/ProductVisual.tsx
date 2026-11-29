import { MediaImage } from "@/components/ui/MediaImage";
import { ApproxAIMockup } from "./ApproxAIMockup";
import { AevoraMockup } from "./AevoraMockup";
import { SmartFoodMockup } from "./SmartFoodMockup";
import { GenericMockup } from "./GenericMockup";

/**
 * Product visual: an uploaded image if the admin set one, otherwise the built-in
 * interface mockup for that product (or a generic one for new products).
 */
export function ProductVisual({
  visual,
  image,
  name,
  tagline,
  features,
  compact,
  priority,
}: {
  visual: string;
  image?: string;
  name: string;
  tagline?: string;
  features?: string[];
  compact?: boolean;
  priority?: boolean;
}) {
  if (image) {
    return (
      <div className="relative aspect-[76/54] w-full overflow-hidden rounded-3xl">
        <MediaImage src={image} alt={`${name} product visual`} className="object-contain" priority={priority} />
      </div>
    );
  }
  switch (visual) {
    case "approx-ai":
      return <ApproxAIMockup compact={compact} />;
    case "aevora":
      return <AevoraMockup compact={compact} />;
    case "smart-food":
      return <SmartFoodMockup compact={compact} />;
    default:
      return <GenericMockup name={name} tagline={tagline} features={features} />;
  }
}

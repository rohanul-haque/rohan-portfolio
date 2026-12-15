import { ExternalLink, MapPin } from "lucide-react";
import { Card } from "@/components/ui/card";
import { mapEmbedUrl } from "@/lib/maps";

/** The Google map from the dashboard's "Google Maps link", with an "Open in Google Maps" shortcut. Renders nothing without a usable link. */
export function ContactMap({ mapUrl, location }: { mapUrl: string | undefined; location: string }) {
  const embed = mapEmbedUrl(mapUrl);
  if (!embed || !mapUrl) return null;

  return (
    <Card className="h-full min-h-[360px] gap-0 overflow-hidden bg-secondary-background p-0 [--card-spacing:0]">
      <iframe
        title={`Map: ${location}`}
        src={embed}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        allowFullScreen
        className="min-h-[300px] w-full flex-1 border-0"
      />
      <div className="flex flex-wrap items-center justify-between gap-2 border-t-2 border-border p-3">
        <span className="inline-flex items-center gap-2 font-bold">
          <MapPin aria-hidden="true" className="size-5" />
          {location}
        </span>
        <a href={mapUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-sm font-bold underline underline-offset-4">
          Open in Google Maps
          <ExternalLink aria-hidden="true" className="size-4" />
        </a>
      </div>
    </Card>
  );
}

import { Link } from "react-router";
import { FormattedMessage } from "react-intl";
import type { Venue } from "../../types/venue";
import { useTranslation } from "../../hooks/useTranslation";
import { safeHostname } from "../../lib/url";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";

export function VenuePanel({
  venue,
  onClose,
}: {
  venue: Venue;
  onClose: () => void;
}) {
  const { t } = useTranslation();

  return (
    <div className="absolute top-12 left-0 bottom-0 w-80 bg-white shadow-lg z-20 overflow-y-auto">
      <div className="sticky top-0 bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between">
        <h2 className="text-base font-semibold truncate pr-2">{venue.name}</h2>
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={onClose}
          aria-label={t("venue.close")}
        >
          &times;
        </Button>
      </div>

      <div className="p-4 space-y-4">
        <div className="flex items-center gap-2">
          <Badge variant="secondary" className="bg-amber-100 text-amber-800">
            <FormattedMessage id={`venue.type.${venue.type}`} />
          </Badge>
          <span className="text-sm text-gray-500">{venue.city}</span>
        </div>

        <div className="text-sm text-gray-700">{venue.address}</div>

        {venue.description && (
          <p className="text-sm text-gray-600 leading-relaxed">
            {venue.description}
          </p>
        )}

        {venue.website && (
          <a
            href={venue.website}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block text-sm text-blue-600 hover:underline"
          >
            {safeHostname(venue.website)} &nearr;
          </a>
        )}

        <Link
          to={`/venue/${venue.id}`}
          className="block text-sm text-blue-600 hover:underline pt-2 border-t border-gray-100"
        >
          <FormattedMessage id="venue.allDetails" /> &rarr;
        </Link>
      </div>
    </div>
  );
}

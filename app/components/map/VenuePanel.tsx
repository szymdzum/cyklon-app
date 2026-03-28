import { Link } from "react-router";
import { FormattedMessage } from "react-intl";
import type { Venue } from "../../types/venue";
import { useTranslation } from "../../hooks/useTranslation";
import { safeHostname } from "../../lib/url";

export function VenuePanel({
  venue,
  onClose,
}: {
  venue: Venue;
  onClose: () => void;
}) {
  const { t } = useTranslation();

  return (
    <div className="absolute top-0 left-0 h-full w-80 bg-white shadow-lg z-10 overflow-y-auto">
      <div className="sticky top-0 bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between">
        <h2 className="text-base font-semibold truncate pr-2">{venue.name}</h2>
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-gray-600 text-xl leading-none cursor-pointer"
          aria-label={t("venue.close")}
        >
          &times;
        </button>
      </div>

      <div className="p-4 space-y-4">
        <div className="flex items-center gap-2">
          <span className="inline-block px-2 py-0.5 text-xs font-medium rounded-full bg-amber-100 text-amber-800">
            <FormattedMessage id={`venue.type.${venue.type}`} />
          </span>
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

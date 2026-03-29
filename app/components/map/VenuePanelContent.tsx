import { FormattedMessage } from 'react-intl';
import { Link } from 'react-router';

import { safeHostname } from '../../lib/url';
import { Badge } from '../ui/badge';

import type { Venue } from '../../types/venue';

export function VenuePanelContent({ venue }: { venue: Venue }) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Badge variant="secondary" className="bg-amber-100 text-amber-800">
          <FormattedMessage id={`venue.type.${venue.type}`} />
        </Badge>
        <span className="text-sm text-gray-500">{venue.city}</span>
      </div>

      <div className="text-sm text-gray-700">{venue.address}</div>

      {venue.description && (
        <p className="text-sm text-gray-600 leading-relaxed">{venue.description}</p>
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
  );
}

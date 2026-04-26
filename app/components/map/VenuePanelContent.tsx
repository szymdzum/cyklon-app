import { FormattedMessage } from 'react-intl';
import { Link } from 'react-router';

import { safeHostname } from '../../lib/url';
import { Badge } from '../ui/badge';

import type { Venue } from '../../types/venue';

interface VenuePanelContentProps {
  venue: Venue;
}

export function VenuePanelContent({ venue }: VenuePanelContentProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Badge variant="secondary" className="bg-accent-soft text-accent-ink">
          <FormattedMessage id={`venue.type.${venue.type}`} />
        </Badge>
        <span className="text-sm text-ink-3">{venue.city}</span>
      </div>

      <div className="text-sm text-ink-2">{venue.address}</div>

      {venue.description && (
        <p className="text-sm text-ink-2 leading-relaxed">{venue.description}</p>
      )}

      {venue.website && (
        <a
          href={venue.website}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-block text-sm text-accent-ink hover:underline"
        >
          {safeHostname(venue.website)} &nearr;
        </a>
      )}

      <Link
        to={`/venue/${venue.id}`}
        className="block text-sm text-accent-ink hover:underline pt-2 border-t border-ink/10"
      >
        <FormattedMessage id="venue.allDetails" /> &rarr;
      </Link>
    </div>
  );
}

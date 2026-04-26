import { EventForm } from './EventForm';
import { EventPanelContent } from './EventPanelContent';
import { LoginPanelContent } from './LoginPanelContent';
import { ProfilePanelContent } from './ProfilePanelContent';
import { VenuePanelContent } from './VenuePanelContent';

import type { PanelState } from '../../hooks/useMapPanel';
import type { LatLng } from '../../types/geo';
import type { Venue } from '../../types/venue';

interface PanelBodyProps {
  panel: PanelState;
  userId: string | null;
  isLoggedIn: boolean;
  venues: Venue[];
  eventCoords: LatLng | null;
  onVenueFormSelect: (venue: Venue) => void;
  onMutated: () => void;
}

export function PanelBody({
  panel,
  userId,
  isLoggedIn,
  venues,
  eventCoords,
  onVenueFormSelect,
  onMutated,
}: PanelBodyProps) {
  switch (panel.mode) {
    case 'venue':
      return <VenuePanelContent venue={panel.venue} />;
    case 'event':
      return (
        <EventPanelContent
          event={panel.event}
          isHost={userId === panel.event.host_id}
          isLoggedIn={isLoggedIn}
          onMutated={onMutated}
        />
      );
    case 'new-event':
      return isLoggedIn ? (
        <EventForm
          venues={venues}
          coordinates={eventCoords}
          onVenueSelect={onVenueFormSelect}
          onCreated={onMutated}
        />
      ) : (
        <LoginPanelContent redirectTo="/?panel=new-event" />
      );
    case 'login':
      return <LoginPanelContent />;
    case 'profile':
      return <ProfilePanelContent />;
    case 'closed':
      return null;
  }
}

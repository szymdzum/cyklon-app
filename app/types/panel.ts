import type { Event } from './event';
import type { Venue } from './venue';

export type PanelState =
  | { mode: 'closed' }
  | { mode: 'venue'; venue: Venue }
  | { mode: 'event'; event: Event }
  | { mode: 'new-event' }
  | { mode: 'login' }
  | { mode: 'profile' };

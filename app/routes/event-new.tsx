import { redirect } from 'react-router';

import type { Route } from './+types/event-new';

export function loader(_args: Route.LoaderArgs) {
  throw redirect('/?panel=new-event');
}

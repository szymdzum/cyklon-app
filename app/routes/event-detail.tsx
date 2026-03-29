import { redirect } from 'react-router';

import type { Route } from './+types/event-detail';

export function loader({ params }: Route.LoaderArgs) {
  throw redirect(`/?event=${params.id}`);
}

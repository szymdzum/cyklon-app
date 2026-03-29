import { redirect } from 'react-router';

import type { Route } from './+types/profile';

export async function loader(_args: Route.LoaderArgs) {
  throw redirect('/?panel=profile');
}

export default function Profile() {
  return null;
}

import { type RouteConfig, index, route } from '@react-router/dev/routes';

export default [
  index('./routes/home.tsx'),
  route('venue/:id', './routes/venue-detail.tsx'),
  route('about', './routes/about.tsx'),
  route('login', './routes/login.tsx'),
  route('auth/callback', './routes/auth-callback.tsx'),
  route('profile', './routes/profile.tsx'),
  route('event/new', './routes/event-new.tsx'),
  route('event/:id', './routes/event-detail.tsx'),
  route('api/event-create', './routes/api.event-create.ts'),
  route('api/event-delete', './routes/api.event-delete.ts'),
  route('api/event-join', './routes/api.event-join.ts'),
  route('api/geocode', './routes/api.geocode.ts'),
  route('api/profile', './routes/api.profile.ts'),
  route('api/search-venues', './routes/api.search-venues.ts'),
] satisfies RouteConfig;

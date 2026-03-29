import { data } from 'react-router';

// Error strategies for loaders:
// - Required data: call serverError() to throw a 500. Page cannot render without it.
// - Optional data: use .catch([]) or a fallback. Page renders with degraded content.
// Example: venues are required (map is useless without them), events are optional.

export function notFound(): never {
  throw data(null, { status: 404 });
}

export function serverError(message: string): never {
  throw new Response(message, { status: 500 });
}

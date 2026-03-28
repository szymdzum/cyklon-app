import { data } from 'react-router';

export function notFound(): never {
  throw data(null, { status: 404 });
}

export function serverError(message: string): never {
  throw new Response(message, { status: 500 });
}

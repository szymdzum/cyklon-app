import { data } from 'react-router';
import { z } from 'zod/v4';

export function actionSuccess<T extends Record<string, unknown>>(payload?: T) {
  return data({ ok: true as const, ...(payload ?? ({} as T)) });
}

export function actionError(error: string, init: { status: number } = { status: 400 }) {
  return data({ ok: false as const, error }, { status: init.status });
}

export async function parseForm<T extends z.ZodType>(
  request: Request,
  schema: T,
): Promise<z.infer<T>> {
  const raw = Object.fromEntries(await request.formData());
  const result = schema.safeParse(raw);
  if (!result.success) {
    throw actionError(z.prettifyError(result.error), { status: 400 });
  }
  return result.data;
}

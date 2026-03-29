export type ActionSuccess<T extends Record<string, unknown> = Record<string, unknown>> = {
  ok: true;
} & T;

export type ActionError = {
  ok: false;
  error: string;
  redirect?: string;
};

export type ActionResult<T extends Record<string, unknown> = Record<string, unknown>> =
  | ActionSuccess<T>
  | ActionError;

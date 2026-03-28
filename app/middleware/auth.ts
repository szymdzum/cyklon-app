import { redirect } from "react-router";
import type { MiddlewareFunction } from "react-router";

type ServerMiddleware = MiddlewareFunction<Response>;
import { userContext } from "./context";

export const requireUser: ServerMiddleware = async (
  { request, context },
  next,
) => {
  const user = context.get(userContext);
  if (!user) {
    const url = new URL(request.url);
    throw redirect(`/login?redirectTo=${encodeURIComponent(url.pathname)}`);
  }
  return next();
};

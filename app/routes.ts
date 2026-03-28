import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("./routes/home.tsx"),
  route("venue/:id", "./routes/venue-detail.tsx"),
  route("about", "./routes/about.tsx"),
  route("login", "./routes/login.tsx"),
  route("auth/callback", "./routes/auth-callback.tsx"),
  route("profile", "./routes/profile.tsx"),
  route("event/new", "./routes/event-new.tsx"),
  route("event/:id", "./routes/event-detail.tsx"),
] satisfies RouteConfig;

import type { VenueType } from "../types/venue";

export const MAP_STYLE = "https://tiles.openfreemap.org/styles/liberty";

export const VENUE_COLORS: Record<VenueType, string> = {
  cafe: "#d97706",
  store: "#2563eb",
  pub: "#7c3aed",
  library: "#059669",
  club: "#dc2626",
  other: "#6b7280",
};

export const TYPE_LABELS: Record<VenueType, string> = {
  cafe: "Kawiarnia",
  store: "Sklep",
  pub: "Pub",
  library: "Biblioteka",
  club: "Klub",
  other: "Inne",
};

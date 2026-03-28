export function MapPin({ color }: { color: string }) {
  return (
    <svg width="24" height="32" viewBox="0 0 24 32">
      <path
        d="M12 0C5.4 0 0 5.4 0 12c0 9 12 20 12 20s12-11 12-20C24 5.4 18.6 0 12 0z"
        fill={color}
      />
      <circle cx="12" cy="11" r="5" fill="white" />
    </svg>
  );
}

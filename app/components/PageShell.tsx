import { Link } from "react-router";
import { FormattedMessage } from "react-intl";

const MAX_WIDTH_CLASSES = {
  "2xl": "max-w-2xl",
  "3xl": "max-w-3xl",
} as const;

export function PageShell({
  title,
  maxWidth = "3xl",
  children,
}: {
  title: string;
  maxWidth?: keyof typeof MAX_WIDTH_CLASSES;
  children: React.ReactNode;
}) {
  const widthClass = MAX_WIDTH_CLASSES[maxWidth];

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 px-4 py-3">
        <div className={`${widthClass} mx-auto flex items-center gap-4`}>
          <Link to="/" className="text-sm text-blue-600 hover:underline">
            &larr; <FormattedMessage id="nav.backToMap" />
          </Link>
          <h1 className="text-lg font-semibold">{title}</h1>
        </div>
      </header>
      <main className={`${widthClass} mx-auto p-4 space-y-6`}>
        {children}
      </main>
    </div>
  );
}

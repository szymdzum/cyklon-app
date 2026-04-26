import { FormattedMessage } from 'react-intl';
import { Link } from 'react-router';

const MAX_WIDTH_CLASSES = {
  '2xl': 'max-w-2xl',
  '3xl': 'max-w-3xl',
} as const;

interface PageShellProps {
  title: string;
  maxWidth?: keyof typeof MAX_WIDTH_CLASSES;
  children: React.ReactNode;
}

export function PageShell({ title, maxWidth = '3xl', children }: PageShellProps) {
  const widthClass = MAX_WIDTH_CLASSES[maxWidth];

  return (
    <div className="min-h-screen bg-paper">
      <header className="bg-paper-2 border-b border-ink/10 px-4 py-3">
        <div className={`${widthClass} mx-auto flex items-center gap-4`}>
          <Link to="/" className="text-sm text-accent-ink hover:underline">
            &larr; <FormattedMessage id="nav.backToMap" />
          </Link>
          <h1 className="text-lg font-semibold text-ink">{title}</h1>
        </div>
      </header>
      <main className={`${widthClass} mx-auto p-4 space-y-6`}>{children}</main>
    </div>
  );
}

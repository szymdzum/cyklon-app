import { Plus } from 'lucide-react';
import { FormattedMessage } from 'react-intl';
import { Link } from 'react-router';

import { cn } from '../../lib/utils';

import { SearchBar } from './SearchBar';

interface MapNavProps {
  isLoggedIn: boolean;
  onNewEvent: () => void;
  onLogin: () => void;
  onProfile: () => void;
}

const ACTION_BUTTON =
  'inline-flex items-center gap-1.5 h-10 px-3.5 rounded-xl text-sm font-medium transition shrink-0';

export function MapNav({ isLoggedIn, onNewEvent, onLogin, onProfile }: MapNavProps) {
  return (
    <header className="fixed top-6 left-6 right-6 z-40 pointer-events-none">
      <div className="pointer-events-auto flex items-center gap-3 px-4 py-2.5 rounded-2xl backdrop-blur-xl bg-paper/70 border border-ink/10 shadow-[0_8px_32px_-12px_rgba(31,29,24,0.18)]">
        <Link to="/" className="flex items-center gap-2 shrink-0">
          <span className="font-display text-2xl leading-none text-ink">Cyklon</span>
        </Link>

        <Link
          to="/about"
          className="text-sm text-ink-2 hover:text-ink transition shrink-0 hidden md:inline-flex"
        >
          <FormattedMessage id="about.title" />
        </Link>

        <SearchBar className="flex-1 max-w-[480px] mx-auto" />

        <button
          type="button"
          onClick={onNewEvent}
          className={cn(
            ACTION_BUTTON,
            'bg-accent text-white shadow-sm hover:bg-accent-2 hidden sm:inline-flex',
          )}
        >
          <Plus className="w-4 h-4" />
          <FormattedMessage id="nav.newEvent" />
        </button>

        {isLoggedIn ? (
          <button
            type="button"
            onClick={onProfile}
            className={cn(
              ACTION_BUTTON,
              'bg-white/70 border border-ink/10 text-ink hover:bg-white',
            )}
          >
            <FormattedMessage id="nav.profile" />
          </button>
        ) : (
          <button
            type="button"
            onClick={onLogin}
            className={cn(
              ACTION_BUTTON,
              'bg-white/70 border border-ink/10 text-ink hover:bg-white',
            )}
          >
            <FormattedMessage id="nav.login" />
          </button>
        )}
      </div>
    </header>
  );
}

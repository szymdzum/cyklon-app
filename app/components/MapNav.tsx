import { FormattedMessage } from 'react-intl';
import { Link } from 'react-router';

import { cn } from '../lib/utils';

import { buttonVariants } from './ui/button';

interface MapNavProps {
  isLoggedIn: boolean;
  onNewEvent: () => void;
}

export function MapNav({ isLoggedIn, onNewEvent }: MapNavProps) {
  return (
    <nav className="absolute top-0 left-0 right-0 z-30 flex items-center justify-between px-4 py-2 pointer-events-none">
      <div className="flex items-center gap-2 pointer-events-auto">
        <Link
          to="/"
          className="text-lg font-bold bg-white/90 backdrop-blur px-3 py-1.5 rounded-lg shadow-sm"
        >
          Cyklon
        </Link>
        <Link
          to="/about"
          className={cn(
            buttonVariants({ variant: 'secondary', size: 'sm' }),
            'bg-white/90 backdrop-blur shadow-sm',
          )}
        >
          <FormattedMessage id="about.title" />
        </Link>
      </div>

      <div className="flex items-center gap-2 pointer-events-auto">
        <button onClick={onNewEvent} className={cn(buttonVariants({ size: 'sm' }), 'shadow-sm')}>
          + <FormattedMessage id="nav.newEvent" />
        </button>
        {isLoggedIn ? (
          <Link
            to="/profile"
            className={cn(
              buttonVariants({ variant: 'secondary', size: 'sm' }),
              'bg-white/90 backdrop-blur shadow-sm',
            )}
          >
            <FormattedMessage id="nav.profile" />
          </Link>
        ) : (
          <Link
            to="/login"
            className={cn(
              buttonVariants({ variant: 'outline', size: 'sm' }),
              'bg-white/90 backdrop-blur shadow-sm',
            )}
          >
            <FormattedMessage id="nav.login" />
          </Link>
        )}
      </div>
    </nav>
  );
}

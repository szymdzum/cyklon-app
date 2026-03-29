import { FormattedMessage } from 'react-intl';
import { Link } from 'react-router';

import { cn } from '../lib/utils';

import { CitySearch } from './CitySearch';
import { buttonVariants } from './ui/button';

import type { CityResult } from '../types/geo';

interface MapNavProps {
  isLoggedIn: boolean;
  savedCity: string | undefined;
  onNewEvent: () => void;
  onLogin: () => void;
  onProfile: () => void;
  onCitySelect: (city: CityResult) => void;
  onCityClear: () => void;
}

export function MapNav({
  isLoggedIn,
  savedCity,
  onNewEvent,
  onLogin,
  onProfile,
  onCitySelect,
  onCityClear,
}: MapNavProps) {
  return (
    <nav className="absolute top-0 left-0 right-0 z-30 flex items-center px-4 py-2 pointer-events-none gap-2">
      <div className="flex items-center gap-2 pointer-events-auto shrink-0">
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
            'bg-white/90 backdrop-blur shadow-sm hidden sm:inline-flex',
          )}
        >
          <FormattedMessage id="about.title" />
        </Link>
      </div>

      <div className="pointer-events-auto flex-1 max-w-xs min-w-0">
        <CitySearch defaultCity={savedCity} onCitySelect={onCitySelect} onCityClear={onCityClear} />
      </div>

      <div className="flex items-center gap-2 pointer-events-auto shrink-0">
        <button onClick={onNewEvent} className={cn(buttonVariants({ size: 'sm' }), 'shadow-sm')}>
          + <FormattedMessage id="nav.newEvent" />
        </button>
        {isLoggedIn ? (
          <button
            onClick={onProfile}
            className={cn(
              buttonVariants({ variant: 'secondary', size: 'sm' }),
              'bg-white/90 backdrop-blur shadow-sm',
            )}
          >
            <FormattedMessage id="nav.profile" />
          </button>
        ) : (
          <button
            onClick={onLogin}
            className={cn(
              buttonVariants({ variant: 'outline', size: 'sm' }),
              'bg-white/90 backdrop-blur shadow-sm',
            )}
          >
            <FormattedMessage id="nav.login" />
          </button>
        )}
      </div>
    </nav>
  );
}

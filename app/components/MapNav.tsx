import { FormattedMessage } from 'react-intl';
import { Link } from 'react-router';

import { Button } from './ui/button';

export function MapNav({ isLoggedIn }: { isLoggedIn: boolean }) {
  return (
    <nav className="absolute top-0 left-0 right-0 z-30 flex items-center justify-between px-4 py-2 pointer-events-none">
      <div className="flex items-center gap-2 pointer-events-auto">
        <Link
          to="/"
          className="text-lg font-bold bg-white/90 backdrop-blur px-3 py-1.5 rounded-lg shadow-sm"
        >
          Cyklon
        </Link>
        <Link to="/about">
          <Button variant="secondary" size="sm" className="bg-white/90 backdrop-blur shadow-sm">
            <FormattedMessage id="about.title" />
          </Button>
        </Link>
      </div>

      <div className="flex items-center gap-2 pointer-events-auto">
        <Link to="/event/new">
          <Button size="sm" className="shadow-sm">
            + <FormattedMessage id="nav.newEvent" />
          </Button>
        </Link>
        {isLoggedIn ? (
          <Link to="/profile">
            <Button variant="secondary" size="sm" className="bg-white/90 backdrop-blur shadow-sm">
              <FormattedMessage id="nav.profile" />
            </Button>
          </Link>
        ) : (
          <Link to="/login">
            <Button variant="outline" size="sm" className="bg-white/90 backdrop-blur shadow-sm">
              <FormattedMessage id="nav.login" />
            </Button>
          </Link>
        )}
      </div>
    </nav>
  );
}

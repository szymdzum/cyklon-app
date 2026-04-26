import { Search } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useIntl } from 'react-intl';
import { useSearchParams } from 'react-router';

import { useMapContext } from '../../contexts/MapContext';
import { useOnClickOutside } from '../../hooks/useOnClickOutside';
import { useSearch } from '../../hooks/useSearch';
import { saveLocation } from '../../lib/location-storage';
import { cn } from '../../lib/utils';

import { SearchResults } from './SearchResults';

import type {
  CitySearchResult,
  DistrictSearchResult,
  SearchResult,
  VenueSearchResult,
} from '../../types/search';

interface SearchBarProps {
  className?: string;
}

const CITY_ZOOM = 12;
const DISTRICT_ZOOM = 14;

function isMacPlatform(): boolean {
  if (typeof navigator === 'undefined') return false;
  return navigator.platform.toLowerCase().includes('mac');
}

/**
 * Photon ids are stringified as `${osm_type}${osm_id}` (e.g. "R336075").
 * `saveLocation` predates the search refactor and stores `osmId` as a number;
 * this strips the leading type prefix to recover the numeric tail.
 */
function parseOsmIdNumeric(id: string): number {
  const num = Number(id.replace(/^[A-Z]/, ''));
  return Number.isFinite(num) ? num : 0;
}

export function SearchBar({ className }: SearchBarProps) {
  const intl = useIntl();
  const inputRef = useRef<HTMLInputElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [, setSearchParams] = useSearchParams();
  const { flyTo, openVenueById } = useMapContext();

  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isMac, setIsMac] = useState(true);

  const { results, loading } = useSearch(query);

  useEffect(() => {
    setIsMac(isMacPlatform());
  }, []);

  useEffect(() => {
    setActiveIndex(0);
  }, [results]);

  useOnClickOutside(wrapperRef, () => setOpen(false), open);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
        inputRef.current?.select();
        if (query.trim().length >= 2) setOpen(true);
      } else if (e.key === 'Escape' && document.activeElement === inputRef.current) {
        e.preventDefault();
        setQuery('');
        setOpen(false);
        inputRef.current?.blur();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [query]);

  const closeAndShow = (label: string) => {
    setOpen(false);
    setQuery(label);
    inputRef.current?.blur();
  };

  const pickVenue = (r: VenueSearchResult) => {
    openVenueById(r.id);
    closeAndShow(r.label);
  };

  const pickCity = (r: CitySearchResult) => {
    flyTo({ lng: r.lng, lat: r.lat }, CITY_ZOOM);
    setSearchParams({ lat: String(r.lat), lng: String(r.lng) }, { replace: true });
    saveLocation({
      osmId: parseOsmIdNumeric(r.id),
      name: r.label,
      state: r.sub,
      lat: r.lat,
      lng: r.lng,
    });
    closeAndShow(r.label);
  };

  const pickDistrict = (r: DistrictSearchResult) => {
    flyTo({ lng: r.lng, lat: r.lat }, DISTRICT_ZOOM);
    closeAndShow(r.label);
  };

  const pick = (result: SearchResult) => {
    switch (result.kind) {
      case 'venue':
        return pickVenue(result);
      case 'city':
        return pickCity(result);
      case 'district':
        return pickDistrict(result);
    }
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!open || results.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((i) => (i + 1) % results.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((i) => (i - 1 + results.length) % results.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const selected = results[activeIndex];
      if (selected) pick(selected);
    }
  };

  return (
    <div ref={wrapperRef} className={cn('relative', className)}>
      <div className="flex items-center h-10 px-3 rounded-xl bg-white/80 border border-ink/10 focus-within:border-accent/50 focus-within:bg-white transition">
        <Search className="w-4 h-4 text-ink-3 mr-2 shrink-0" />
        <input
          ref={inputRef}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => {
            if (query.trim().length >= 2) setOpen(true);
          }}
          onKeyDown={onKeyDown}
          placeholder={intl.formatMessage({ id: 'search.placeholder' })}
          className="flex-1 bg-transparent outline-none text-sm placeholder:text-ink-3"
          aria-label={intl.formatMessage({ id: 'search.placeholder' })}
        />
        <kbd className="ml-2 px-1.5 py-0.5 rounded bg-ink/5 border border-ink/10 font-mono text-[10px] text-ink-3 hidden sm:inline-flex">
          {isMac ? '⌘K' : 'Ctrl K'}
        </kbd>
      </div>

      {open && (
        <SearchResults
          results={results}
          activeIndex={activeIndex}
          loading={loading}
          query={query}
          onHover={setActiveIndex}
          onPick={pick}
        />
      )}
    </div>
  );
}

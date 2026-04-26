import { Building2, CornerDownLeft, LandPlot, MapPin } from 'lucide-react';
import { useMemo } from 'react';
import { FormattedMessage } from 'react-intl';

import { cn } from '../../lib/utils';

import type { SearchResult, SearchResultKind } from '../../types/search';

interface SearchResultsProps {
  results: SearchResult[];
  activeIndex: number;
  loading: boolean;
  query: string;
  onHover: (index: number) => void;
  onPick: (result: SearchResult) => void;
}

interface GroupedItem {
  result: SearchResult;
  index: number;
}

interface ResultGroup {
  kind: SearchResultKind;
  items: GroupedItem[];
}

const GROUP_ORDER: SearchResultKind[] = ['city', 'district', 'venue'];
const GROUP_LABEL: Record<SearchResultKind, string> = {
  city: 'search.group.cities',
  district: 'search.group.districts',
  venue: 'search.group.venues',
};

function ResultIcon({ kind }: { kind: SearchResultKind }) {
  if (kind === 'city') return <Building2 className="w-4 h-4 text-ink-3 shrink-0" />;
  if (kind === 'district') return <LandPlot className="w-4 h-4 text-ink-3 shrink-0" />;
  return <MapPin className="w-4 h-4 text-accent shrink-0" />;
}

function buildGroups(results: SearchResult[]): ResultGroup[] {
  let cursor = 0;
  const groups: ResultGroup[] = [];
  for (const kind of GROUP_ORDER) {
    const items: GroupedItem[] = [];
    for (const result of results) {
      if (result.kind !== kind) continue;
      items.push({ result, index: cursor });
      cursor += 1;
    }
    if (items.length > 0) groups.push({ kind, items });
  }
  return groups;
}

export function SearchResults({
  results,
  activeIndex,
  loading,
  query,
  onHover,
  onPick,
}: SearchResultsProps) {
  const hasQuery = query.trim().length >= 2;
  const groups = useMemo(() => buildGroups(results), [results]);

  if (loading && results.length === 0) {
    return (
      <div className="absolute left-0 right-0 mt-2 rounded-xl border border-ink/10 bg-paper/95 backdrop-blur-xl shadow-[0_12px_32px_-12px_rgba(31,29,24,0.25)] overflow-hidden">
        <div className="p-2 space-y-1.5">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-9 rounded-md bg-ink/5 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (hasQuery && results.length === 0 && !loading) {
    return (
      <div className="absolute left-0 right-0 mt-2 rounded-xl border border-ink/10 bg-paper/95 backdrop-blur-xl shadow-[0_12px_32px_-12px_rgba(31,29,24,0.25)] p-4 text-sm text-ink-3">
        <FormattedMessage id="search.empty" />
      </div>
    );
  }

  if (groups.length === 0) return null;

  return (
    <div className="absolute left-0 right-0 mt-2 rounded-xl border border-ink/10 bg-paper/95 backdrop-blur-xl shadow-[0_12px_32px_-12px_rgba(31,29,24,0.25)] overflow-hidden max-h-[60vh] overflow-y-auto">
      {groups.map(({ kind, items }) => (
        <div key={kind} className="py-1">
          <div className="px-3 pt-1 pb-0.5 font-mono text-[10px] uppercase tracking-wider text-ink-3">
            <FormattedMessage id={GROUP_LABEL[kind]} />
          </div>
          {items.map(({ result, index }) => {
            const isActive = index === activeIndex;
            return (
              <button
                key={`${result.kind}:${result.id}`}
                type="button"
                onMouseEnter={() => onHover(index)}
                onMouseDown={(e) => {
                  e.preventDefault();
                  onPick(result);
                }}
                className={cn(
                  'w-full flex items-center gap-3 px-3 py-2 text-left transition',
                  isActive ? 'bg-accent-soft' : 'hover:bg-ink/5',
                )}
              >
                <ResultIcon kind={result.kind} />
                <div className="flex-1 min-w-0">
                  <div className="text-sm text-ink truncate">{result.label}</div>
                  {result.sub && <div className="text-xs text-ink-3 truncate">{result.sub}</div>}
                </div>
                {isActive && <CornerDownLeft className="w-3.5 h-3.5 text-ink-3 shrink-0" />}
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}

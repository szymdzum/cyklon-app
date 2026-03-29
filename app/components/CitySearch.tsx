import { Combobox } from '@base-ui/react/combobox';
import { MapPin, X } from 'lucide-react';
import { useRef, useCallback } from 'react';
import { useFetcher } from 'react-router';

import { useTranslation } from '../hooks/useTranslation';

import type { CityResult } from '../types/geo';

interface CitySearchProps {
  defaultCity?: string;
  onCitySelect: (city: CityResult) => void;
  onCityClear: () => void;
}

export function CitySearch({ defaultCity, onCitySelect, onCityClear }: CitySearchProps) {
  const { t } = useTranslation();
  const fetcher = useFetcher<{ results: CityResult[] }>();
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(null);

  const results = fetcher.data?.results ?? [];

  const handleInputChange = useCallback(
    (inputValue: string) => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      if (inputValue.length < 2) return;
      debounceRef.current = setTimeout(() => {
        fetcher.load(`/api/geocode?q=${encodeURIComponent(inputValue)}`);
      }, 300);
    },
    [fetcher],
  );

  const handleValueChange = useCallback(
    (value: CityResult | null) => {
      if (value) onCitySelect(value);
    },
    [onCitySelect],
  );

  return (
    <Combobox.Root<CityResult>
      defaultValue={null}
      defaultInputValue={defaultCity ?? ''}
      onValueChange={handleValueChange}
      onInputValueChange={handleInputChange}
      itemToStringLabel={(city) => city.name}
      isItemEqualToValue={(a, b) => a.osmId === b.osmId}
      filter={null}
      autoHighlight
    >
      <div className="relative">
        <MapPin className="absolute left-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground pointer-events-none" />
        <Combobox.Input
          placeholder={t('citySearch.placeholder')}
          className="h-8 w-full rounded-lg bg-white/90 backdrop-blur shadow-sm pl-7 pr-7 text-sm outline-none focus:ring-2 focus:ring-primary/30"
        />
        {defaultCity && (
          <button
            type="button"
            onClick={onCityClear}
            className="absolute right-1.5 top-1/2 -translate-y-1/2 p-0.5 rounded hover:bg-black/10"
          >
            <X className="h-3.5 w-3.5 text-muted-foreground" />
          </button>
        )}
      </div>

      <Combobox.Portal>
        <Combobox.Positioner side="bottom" align="start" sideOffset={4}>
          <Combobox.Popup className="z-50 bg-white rounded-lg shadow-lg border border-gray-200 py-1 min-w-[200px] max-w-[320px]">
            <Combobox.List>
              {results.map((city) => (
                <Combobox.Item
                  key={city.osmId}
                  value={city}
                  className="flex flex-col px-3 py-1.5 text-sm cursor-pointer data-[highlighted]:bg-gray-100"
                >
                  <span className="font-medium">{city.name}</span>
                  {city.state && (
                    <span className="text-xs text-muted-foreground">{city.state}</span>
                  )}
                </Combobox.Item>
              ))}
            </Combobox.List>
            {results.length === 0 && fetcher.state === 'idle' && (
              <div className="px-3 py-2 text-sm text-muted-foreground">
                {t('citySearch.noResults')}
              </div>
            )}
          </Combobox.Popup>
        </Combobox.Positioner>
      </Combobox.Portal>
    </Combobox.Root>
  );
}

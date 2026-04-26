import { useEffect } from 'react';
import { FormattedMessage } from 'react-intl';
import { useFetcher, useNavigate } from 'react-router';

import { useTranslation } from '../../hooks/useTranslation';
import { EVENT_TYPES, EXPERIENCE_LEVELS } from '../../types/event';
import { Button } from '../ui/button';
import { FormFeedback } from '../ui/form-feedback';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Select } from '../ui/select';
import { Textarea } from '../ui/textarea';

import type { action as eventCreateAction } from '../../routes/api.event-create';
import type { LatLng } from '../../types/geo';
import type { Venue } from '../../types/venue';

interface EventFormProps {
  venues: Venue[];
  coordinates: LatLng | null;
  onVenueSelect: (venue: Venue) => void;
  onCreated: () => void;
}

export function EventForm({ venues, coordinates, onVenueSelect, onCreated }: EventFormProps) {
  const { t } = useTranslation();
  const fetcher = useFetcher<typeof eventCreateAction>();
  const navigate = useNavigate();

  const isSubmitting = fetcher.state !== 'idle';
  const result = fetcher.data;
  const error = result && !result.ok ? result.error : null;
  const success = result?.ok === true;
  const redirectPath =
    result && !result.ok && 'redirect' in result && typeof result.redirect === 'string'
      ? result.redirect
      : null;

  useEffect(() => {
    if (success) onCreated();
  }, [success, onCreated]);

  useEffect(() => {
    if (redirectPath) navigate(redirectPath);
  }, [redirectPath, navigate]);

  const handleVenueChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const venueId = e.target.value;
    if (!venueId) return;
    const venue = venues.find((v) => v.id === venueId);
    if (venue) onVenueSelect(venue);
  };

  return (
    <fetcher.Form method="post" action="/api/event-create" className="space-y-4">
      {!coordinates && (
        <p className="text-sm text-accent-ink bg-accent-soft rounded-lg p-3">
          <FormattedMessage id="event.clickMapHint" />
        </p>
      )}

      {coordinates && (
        <>
          <input type="hidden" name="lng" value={coordinates.lng} />
          <input type="hidden" name="lat" value={coordinates.lat} />
        </>
      )}

      <div>
        <Label htmlFor="panel-title" className="mb-1">
          <FormattedMessage id="event.title" />
        </Label>
        <Input
          id="panel-title"
          name="title"
          type="text"
          required
          placeholder={t('event.titlePlaceholder')}
        />
      </div>

      <div>
        <Label htmlFor="panel-type" className="mb-1">
          <FormattedMessage id="event.type" />
        </Label>
        <Select id="panel-type" name="type" required>
          {EVENT_TYPES.map((et) => (
            <option key={et} value={et}>
              {t(`event.type.${et}`)}
            </option>
          ))}
        </Select>
      </div>

      <div>
        <Label htmlFor="panel-venue" className="mb-1">
          <FormattedMessage id="event.location" />
        </Label>
        <Select id="panel-venue" name="venue_id" onChange={handleVenueChange}>
          <option value="">{t('event.customLocation')}</option>
          {venues.map((v) => (
            <option key={v.id} value={v.id}>
              {v.name} ({v.city})
            </option>
          ))}
        </Select>
      </div>

      <div>
        <Label htmlFor="panel-custom-location" className="mb-1">
          <FormattedMessage id="event.customLocation" />
        </Label>
        <Input id="panel-custom-location" name="custom_location" type="text" />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label htmlFor="panel-date" className="mb-1">
            <FormattedMessage id="event.date" />
          </Label>
          <Input id="panel-date" name="date" type="date" required />
        </div>
        <div>
          <Label htmlFor="panel-start-time" className="mb-1">
            <FormattedMessage id="event.startTime" />
          </Label>
          <Input id="panel-start-time" name="start_time" type="time" required />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label htmlFor="panel-min-players" className="mb-1">
            <FormattedMessage id="event.minPlayers" />
          </Label>
          <Input
            id="panel-min-players"
            name="min_players"
            type="number"
            min={2}
            max={20}
            defaultValue={2}
            required
          />
        </div>
        <div>
          <Label htmlFor="panel-max-players" className="mb-1">
            <FormattedMessage id="event.maxPlayers" />
          </Label>
          <Input
            id="panel-max-players"
            name="max_players"
            type="number"
            min={2}
            max={20}
            defaultValue={6}
            required
          />
        </div>
      </div>

      <div>
        <Label htmlFor="panel-experience" className="mb-1">
          <FormattedMessage id="event.experience" />
        </Label>
        <Select id="panel-experience" name="experience">
          {EXPERIENCE_LEVELS.map((level) => (
            <option key={level} value={level}>
              {t(`event.experience.${level}`)}
            </option>
          ))}
        </Select>
      </div>

      <div>
        <Label htmlFor="panel-description" className="mb-1">
          <FormattedMessage id="event.description" />
        </Label>
        <Textarea
          id="panel-description"
          name="description"
          rows={3}
          placeholder={t('event.descriptionPlaceholder')}
        />
      </div>

      <FormFeedback error={error} />

      <Button type="submit" className="w-full" disabled={isSubmitting || !coordinates}>
        <FormattedMessage id="event.create" />
      </Button>
    </fetcher.Form>
  );
}

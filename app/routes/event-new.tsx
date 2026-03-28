import { FormattedMessage } from 'react-intl';
import { Form, redirect, data } from 'react-router';
import { z } from 'zod/v4';

import { PageShell } from '../components/PageShell';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Select } from '../components/ui/select';
import { Textarea } from '../components/ui/textarea';
import { useTranslation } from '../hooks/useTranslation';
import { requireUser } from '../middleware/auth';
import { supabaseContext, requireUserFromContext } from '../middleware/context';
import { EVENT_TYPES, EXPERIENCE_LEVELS } from '../types/event';
import { VenueOptionSchema } from '../types/venue';

import type { Route } from './+types/event-new';

export function meta(_args: Route.MetaArgs) {
  return [{ title: 'Nowe wydarzenie | Cyklon' }];
}

export const middleware: Route.MiddlewareFunction[] = [requireUser];

export async function loader({ context }: Route.LoaderArgs) {
  const supabase = context.get(supabaseContext);
  const user = requireUserFromContext(context);

  const { data: profile } = await supabase.from('profiles').select('id').eq('id', user.id).single();

  if (!profile) throw redirect('/profile?redirectTo=/event/new');

  const { data: rows } = await supabase.from('venues').select('id, name, city').order('city');

  const venues = z
    .array(VenueOptionSchema)
    .catch([])
    .parse(rows ?? []);

  return { venues };
}

const EventFormSchema = z.object({
  title: z.string().min(1).max(200),
  type: z.enum(EVENT_TYPES),
  venue_id: z
    .string()
    .transform((v) => (v === '' ? null : v))
    .pipe(z.nullable(z.uuid())),
  custom_location: z
    .string()
    .transform((v) => (v === '' ? null : v))
    .pipe(z.nullable(z.string().max(200))),
  lng: z.coerce.number().min(-180).max(180).finite(),
  lat: z.coerce.number().min(-90).max(90).finite(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  start_time: z.string().regex(/^\d{2}:\d{2}$/),
  end_time: z
    .string()
    .transform((v) => (v === '' ? null : v))
    .pipe(z.nullable(z.string().regex(/^\d{2}:\d{2}$/))),
  min_players: z.coerce.number().int().min(2).max(20),
  max_players: z.coerce.number().int().min(2).max(20),
  experience: z.enum(EXPERIENCE_LEVELS),
  description: z
    .string()
    .transform((v) => (v === '' ? null : v))
    .pipe(z.nullable(z.string().max(2000))),
});

export async function action({ request, context }: Route.ActionArgs) {
  const supabase = context.get(supabaseContext);
  const user = requireUserFromContext(context);

  const formData = await request.formData();
  const raw = Object.fromEntries(formData);
  const result = EventFormSchema.safeParse(raw);

  if (!result.success) {
    return data({ error: z.prettifyError(result.error) });
  }

  const v = result.data;

  const { data: event, error } = await supabase
    .from('events')
    .insert({
      type: v.type,
      title: v.title,
      host_id: user.id,
      venue_id: v.venue_id,
      custom_location: v.custom_location,
      location: `SRID=4326;POINT(${v.lng} ${v.lat})`,
      date: v.date,
      start_time: v.start_time,
      end_time: v.end_time,
      min_players: v.min_players,
      max_players: v.max_players,
      experience: v.experience,
      description: v.description,
      games: [],
    })
    .select('id')
    .single();

  if (error) {
    return data({ error: error.message });
  }

  return redirect(`/event/${event.id}`);
}

export default function EventNew({ loaderData, actionData }: Route.ComponentProps) {
  const { t } = useTranslation();
  const { venues } = loaderData;

  return (
    <PageShell title={t('event.newTitle')}>
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 max-w-lg mx-auto">
        {actionData?.error && <p className="text-sm text-red-600 mb-4">{actionData.error}</p>}

        <Form method="post" className="space-y-4">
          <div>
            <Label htmlFor="title" className="mb-1">
              <FormattedMessage id="event.title" />
            </Label>
            <Input
              id="title"
              name="title"
              type="text"
              required
              placeholder={t('event.titlePlaceholder')}
            />
          </div>

          <div>
            <Label htmlFor="type" className="mb-1">
              <FormattedMessage id="event.type" />
            </Label>
            <Select id="type" name="type" required>
              {EVENT_TYPES.map((et) => (
                <option key={et} value={et}>
                  {t(`event.type.${et}`)}
                </option>
              ))}
            </Select>
          </div>

          <div>
            <Label htmlFor="venue_id" className="mb-1">
              <FormattedMessage id="event.location" />
            </Label>
            <Select id="venue_id" name="venue_id">
              <option value="">{t('event.customLocation')}</option>
              {venues.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name} ({v.city})
                </option>
              ))}
            </Select>
          </div>

          <input type="hidden" name="lng" value="19.02" />
          <input type="hidden" name="lat" value="50.26" />

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="date" className="mb-1">
                <FormattedMessage id="event.date" />
              </Label>
              <Input id="date" name="date" type="date" required />
            </div>
            <div>
              <Label htmlFor="start_time" className="mb-1">
                <FormattedMessage id="event.startTime" />
              </Label>
              <Input id="start_time" name="start_time" type="time" required />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="min_players" className="mb-1">
                <FormattedMessage id="event.minPlayers" />
              </Label>
              <Input
                id="min_players"
                name="min_players"
                type="number"
                min={2}
                max={20}
                defaultValue={2}
                required
              />
            </div>
            <div>
              <Label htmlFor="max_players" className="mb-1">
                <FormattedMessage id="event.maxPlayers" />
              </Label>
              <Input
                id="max_players"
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
            <Label htmlFor="experience" className="mb-1">
              <FormattedMessage id="event.experience" />
            </Label>
            <Select id="experience" name="experience">
              {EXPERIENCE_LEVELS.map((level) => (
                <option key={level} value={level}>
                  {t(`event.experience.${level}`)}
                </option>
              ))}
            </Select>
          </div>

          <div>
            <Label htmlFor="description" className="mb-1">
              <FormattedMessage id="event.description" />
            </Label>
            <Textarea
              id="description"
              name="description"
              rows={3}
              placeholder={t('event.descriptionPlaceholder')}
            />
          </div>

          <Button type="submit" className="w-full">
            <FormattedMessage id="event.create" />
          </Button>
        </Form>
      </div>
    </PageShell>
  );
}

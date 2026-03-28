import { FormattedMessage } from 'react-intl';

import { PageShell } from '../components/PageShell';
import { useTranslation } from '../hooks/useTranslation';

import type { Route } from './+types/about';

export function meta(_args: Route.MetaArgs) {
  return [
    { title: 'O projekcie | Cyklon' },
    {
      name: 'description',
      content: 'Cyklon - platforma do znajdowania graczy planszówkowych w Polsce.',
    },
  ];
}

export default function About() {
  const { t } = useTranslation();

  return (
    <PageShell title={t('about.title')} maxWidth="2xl">
      <section className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 space-y-4">
        <h2 className="text-xl font-bold">
          <FormattedMessage id="about.whatIs.title" />
        </h2>
        <p className="text-sm text-gray-700 leading-relaxed">
          <FormattedMessage id="about.whatIs.p1" />
        </p>
        <p className="text-sm text-gray-700 leading-relaxed">
          <FormattedMessage id="about.whatIs.p2" />
        </p>
      </section>

      <section className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 space-y-4">
        <h2 className="text-xl font-bold">
          <FormattedMessage id="about.planned.title" />
        </h2>
        <ul className="text-sm text-gray-700 space-y-2 list-disc list-inside">
          <li>
            <FormattedMessage id="about.planned.events" />
          </li>
          <li>
            <FormattedMessage id="about.planned.bgg" />
          </li>
          <li>
            <FormattedMessage id="about.planned.picker" />
          </li>
          <li>
            <FormattedMessage id="about.planned.comments" />
          </li>
        </ul>
      </section>

      <section className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 space-y-4">
        <h2 className="text-xl font-bold">
          <FormattedMessage id="about.contact.title" />
        </h2>
        <p className="text-sm text-gray-700">
          <FormattedMessage id="about.contact.text" />{' '}
          <a href="mailto:szymon@kumak.dev" className="text-blue-600 hover:underline">
            szymon@kumak.dev
          </a>
        </p>
      </section>
    </PageShell>
  );
}

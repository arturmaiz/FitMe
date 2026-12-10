import { Link } from 'react-router';

import { t } from '@shared/i18n/t';

import { LogoMark } from '../icons/LogoMark';
import { PageHeader } from '../primitives/PageHeader';
import { ThemeToggle } from '../theme/ThemeToggle';
import { ControlsSection } from './sections/ControlsSection';
import { DataSection } from './sections/DataSection';
import { FeedbackSection } from './sections/FeedbackSection';
import { FoundationsSection } from './sections/FoundationsSection';
import { LoadersSection } from './sections/LoadersSection';
import { OverlaysSection } from './sections/OverlaysSection';

/** Dev-only `/design` route: every token, primitive and motion pattern in one place. */
export const DesignShowcasePage = () => (
  <main className="mx-auto w-full max-w-5xl px-5 pt-[calc(var(--safe-top)+1.5rem)] pb-24">
    <PageHeader
      title={t('showcase.title')}
      subtitle={t('showcase.subtitle')}
      actions={
        <>
          <Link
            to="/"
            aria-label={t('showcase.backToApp')}
            className="grid size-11 place-items-center rounded-full hover:bg-surface-2"
          >
            <LogoMark size={28} />
          </Link>
          <ThemeToggle />
        </>
      }
    />
    <FoundationsSection />
    <ControlsSection />
    <OverlaysSection />
    <DataSection />
    <FeedbackSection />
    <LoadersSection />
  </main>
);

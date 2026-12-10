import { LogoMark } from '@design/icons/LogoMark';
import { AppearanceCard } from '@features/settings';
import { t } from '@shared/i18n/t';

import { ControlsSection } from '../../components/ControlsSection';
import { FoundationsSection } from '../../components/FoundationsSection';
import { LoadersSection } from '../../components/LoadersSection';
import { OverlaysSection } from '../../components/OverlaysSection';
import { StatesSection } from '../../components/StatesSection';
import { ValuesSection } from '../../components/ValuesSection';

/** Dev-only `/design` route: every token, primitive and motion pattern in one place. */
export const DesignShowcasePage = () => (
  <main className="mx-auto flex w-full max-w-4xl flex-col gap-12 px-4 py-10 sm:px-6">
    <header className="flex flex-col gap-3">
      <LogoMark size={48} shouldDraw />
      <h1 className="text-3xl font-semibold tracking-tight">{t('showcase.title')}</h1>
      <p className="text-content-secondary">{t('showcase.description')}</p>
    </header>
    <AppearanceCard />
    <FoundationsSection />
    <ControlsSection />
    <ValuesSection />
    <OverlaysSection />
    <StatesSection />
    <LoadersSection />
  </main>
);

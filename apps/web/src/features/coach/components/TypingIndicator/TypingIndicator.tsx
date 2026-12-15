import { CoachMark } from '@design/primitives/CoachMark';
import { t } from '@shared/i18n/t';

export const TypingIndicator = () => (
  <span role="status" aria-label={t('coach.typing')} className="inline-flex">
    <CoachMark size={38} isThinking />
  </span>
);

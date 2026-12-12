import { type NotificationKind, type NotificationPrefs } from '@hayde/domain';

import { Toggle } from '@design/primitives/Toggle';
import { t, type TranslationKey } from '@shared/i18n/t';
import { haptic } from '@shared/utils/haptics';

interface KindSwitchesProps {
  prefs: NotificationPrefs;
  onChange: (kind: NotificationKind, isOn: boolean) => void;
}

/** In the order people care about them: news about their plan first, nudges last. */
const KINDS: readonly { kind: NotificationKind; label: TranslationKey; hint: TranslationKey }[] = [
  {
    kind: 'plan_ready',
    label: 'notifications.kind.plan_ready',
    hint: 'notifications.kind.plan_readyHint',
  },
  {
    kind: 'milestone',
    label: 'notifications.kind.milestone',
    hint: 'notifications.kind.milestoneHint',
  },
  {
    kind: 'weekly_recap',
    label: 'notifications.kind.weekly_recap',
    hint: 'notifications.kind.weekly_recapHint',
  },
  {
    kind: 'inactivity',
    label: 'notifications.kind.inactivity',
    hint: 'notifications.kind.inactivityHint',
  },
];

/** One switch per kind of message. They apply to every device the user has turned on. */
export const KindSwitches = ({ prefs, onChange }: KindSwitchesProps) => (
  <section aria-labelledby="kind-switches-title" className="flex flex-col gap-1">
    <h3 id="kind-switches-title" className="type-title mb-1 text-base">
      {t('notifications.kinds.title')}
    </h3>
    <div className="divide-border flex flex-col divide-y">
      {KINDS.map(({ kind, label, hint }) => (
        <div key={kind} className="py-2">
          <Toggle
            id={`notify-${kind}`}
            label={t(label)}
            description={t(hint)}
            isChecked={prefs[kind]}
            onChange={(isOn) => {
              haptic('tap');
              onChange(kind, isOn);
            }}
          />
        </div>
      ))}
    </div>
  </section>
);

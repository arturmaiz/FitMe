import { t } from '@shared/i18n/t';
import { cn } from '@shared/utils/cn';

const CHOICES = [
  { value: true, key: 'onboarding.screen.yes' },
  { value: false, key: 'onboarding.screen.no' },
] as const;

interface YesNoQuestionProps {
  name: string;
  question: string;
  value: boolean | undefined;
  onChange: (value: boolean) => void;
}

/** A question with Yes / No pills, built on native radio inputs. */
export const YesNoQuestion = ({ name, question, value, onChange }: YesNoQuestionProps) => (
  <fieldset className="border-border flex flex-col gap-3 border-b pb-5 last:border-b-0">
    <legend className="pb-3 text-pretty">{question}</legend>
    <div className="flex gap-2">
      {CHOICES.map((choice) => {
        const isSelected = value === choice.value;
        return (
          <label
            key={choice.key}
            className={cn(
              'has-focus-visible:ring-accent flex min-h-11 min-w-20 cursor-pointer items-center justify-center rounded-full border px-5 text-sm font-medium transition-colors has-focus-visible:ring-2',
              isSelected && choice.value && 'border-warning bg-warning/15',
              isSelected && !choice.value && 'border-accent bg-accent/15',
              !isSelected && 'border-border text-content-secondary hover:border-border-strong',
            )}
          >
            <input
              type="radio"
              name={name}
              className="sr-only"
              checked={isSelected}
              onChange={() => {
                onChange(choice.value);
              }}
            />
            {t(choice.key)}
          </label>
        );
      })}
    </div>
  </fieldset>
);

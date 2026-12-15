import { ACTIVITIES } from '@hayde/domain';

import { Chip } from '@design/primitives/Chip';
import { TextField } from '@design/primitives/TextField';
import { Toggle } from '@design/primitives/Toggle';
import { activityColor } from '@design/tokens';
import { t, tOption } from '@shared/i18n/t';

import type { LibraryFilter } from '../../model/library.types';

interface LibraryFiltersProps {
  filter: LibraryFilter;
  onChange: (filter: LibraryFilter) => void;
  hasEquipment: boolean;
}

export const LibraryFilters = ({ filter, onChange, hasEquipment }: LibraryFiltersProps) => {
  const update = (patch: Partial<LibraryFilter>) => {
    onChange({ ...filter, ...patch });
  };

  return (
    <div className="flex flex-col gap-4">
      <TextField
        id="library-search"
        type="search"
        label={t('library.search')}
        placeholder={t('library.searchPlaceholder')}
        value={filter.search}
        onChange={(event) => {
          update({ search: event.target.value });
        }}
      />
      <div
        role="group"
        aria-label={t('library.activity')}
        className="flex gap-2 overflow-x-auto py-1 sm:flex-wrap [&>button]:shrink-0"
      >
        <Chip
          isSelected={filter.activity === null}
          onToggle={() => {
            update({ activity: null });
          }}
        >
          {t('library.all')}
        </Chip>
        {ACTIVITIES.map((activity) => (
          <Chip
            key={activity}
            isSelected={filter.activity === activity}
            tone={activityColor(activity)}
            onToggle={(isSelected) => {
              update({ activity: isSelected ? activity : null });
            }}
          >
            {tOption('activity', activity)}
          </Chip>
        ))}
      </div>
      <div className="bg-surface-1 grid gap-x-6 rounded-2xl px-4 py-1 sm:grid-cols-2">
        <Toggle
          id="library-safe-only"
          label={t('library.safeOnly')}
          description={t('library.safeOnlyHint')}
          isChecked={filter.isSafeOnly}
          onChange={(isSafeOnly) => {
            update({ isSafeOnly });
          }}
        />
        <Toggle
          id="library-equipment"
          label={t('library.myEquipment')}
          description={hasEquipment ? t('library.myEquipmentHint') : t('library.noGoal')}
          isChecked={filter.isMyEquipmentOnly && hasEquipment}
          isDisabled={!hasEquipment}
          onChange={(isMyEquipmentOnly) => {
            update({ isMyEquipmentOnly });
          }}
        />
      </div>
    </div>
  );
};

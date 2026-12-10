import type { BodyRegion, BodySide } from '@hayde/domain';

import { t, tOption } from '@shared/i18n/t';

/** "Left knee", "Right shoulder", or just "Neck" for centre regions. */
export const spotLabel = (region: BodyRegion, side: BodySide): string => {
  const name = tOption('body_region', region);
  if (side === 'both') return name;
  return t(side === 'left' ? 'bodyMap.left' : 'bodyMap.right', {
    region: name.toLocaleLowerCase(),
  });
};

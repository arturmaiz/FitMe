import { m } from 'motion/react';
import { useCallback, useRef, useState } from 'react';

import { Button } from '@design/primitives/Button';
import { TextField } from '@design/primitives/TextField';
import { errorMessage } from '@shared/api/apiError';
import { t } from '@shared/i18n/t';
import { haptic } from '@shared/utils/haptics';

import { useBarcodeLookup } from '../../../../api/foods.queries';
import { useBarcodeCamera } from './useBarcodeCamera';

import type { FoodOption } from '../../../../model/nutrition.types';

interface BarcodeScannerProps {
  onFound: (food: FoodOption) => void;
  onNotFound: () => void;
}

/**
 * Scans a barcode with the camera where the browser can read one, with typed entry as the
 * fallback (and for damaged labels). The product comes from the shared cache or Open Food Facts.
 */
export const BarcodeScanner = ({ onFound, onNotFound }: BarcodeScannerProps) => {
  const video = useRef<HTMLVideoElement>(null);
  const lookup = useBarcodeLookup();
  const [typed, setTyped] = useState('');

  const find = useCallback(
    (code: string) => {
      haptic('success');
      lookup.mutate(code, { onSuccess: onFound });
    },
    [lookup, onFound],
  );
  const camera = useBarcodeCamera(video, find);
  const isNotFound =
    lookup.error !== null && (lookup.error as { code?: string }).code === 'not_found';

  const submit = () => {
    if (/^\d{8,14}$/.test(typed)) find(typed);
  };

  return (
    <div className="flex flex-col gap-4">
      {(camera === 'starting' || camera === 'scanning') && (
        <div className="bg-surface-2 relative aspect-[4/3] overflow-hidden rounded-2xl">
          <video ref={video} muted playsInline className="size-full object-cover" />
          <div
            aria-hidden
            className="absolute inset-x-8 top-1/2 h-24 -translate-y-1/2 rounded-xl border-2 border-white/80"
          />
          <m.div
            aria-hidden
            className="bg-accent absolute inset-x-10 top-1/2 h-0.5"
            animate={{ y: [-40, 40, -40] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
          />
          <p className="glass absolute inset-x-3 bottom-3 rounded-xl px-3 py-2 text-center text-sm">
            {lookup.isPending ? t('nutrition.lookingUp') : t('nutrition.pointCamera')}
          </p>
        </div>
      )}
      {camera === 'denied' && (
        <p className="text-content-secondary text-sm">{t('nutrition.cameraDenied')}</p>
      )}
      {camera === 'unsupported' && (
        <p className="text-content-secondary text-sm">{t('nutrition.cameraUnsupported')}</p>
      )}

      <form
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
        className="flex items-end gap-2"
      >
        <div className="flex-1">
          <TextField
            id="barcode-digits"
            label={t('nutrition.typeBarcode')}
            inputMode="numeric"
            autoComplete="off"
            value={typed}
            maxLength={14}
            onChange={(event) => {
              setTyped(event.target.value.replace(/\D/g, ''));
            }}
          />
        </div>
        <Button type="submit" isLoading={lookup.isPending} disabled={!/^\d{8,14}$/.test(typed)}>
          {t('nutrition.lookUp')}
        </Button>
      </form>

      {lookup.error && (
        <div role="alert" className="flex flex-col items-start gap-2">
          <p className="text-content-secondary text-sm">
            {isNotFound ? t('nutrition.barcodeNotFound') : errorMessage(lookup.error)}
          </p>
          {isNotFound && (
            <Button variant="secondary" size="sm" onClick={onNotFound}>
              {t('nutrition.createFood')}
            </Button>
          )}
        </div>
      )}
    </div>
  );
};

import { useMemo } from 'react';
import { Color } from 'three';

import { useTheme } from '@design/theme';
import { readToken, type ColorToken } from '@design/tokens';

export interface Palette {
  body: Color;
  highlight: Color;
  floor: Color;
  mat: Color;
  prop: Color;
}

let probe: CanvasRenderingContext2D | null = null;

/** Converts any CSS colour (including oklch, which three.js can't parse) to a three.js Color. */
const toColor = (css: string): Color => {
  probe ??= document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  if (!probe) return new Color('#888888');
  probe.clearRect(0, 0, 1, 1);
  probe.fillStyle = css;
  probe.fillRect(0, 0, 1, 1);
  const [r = 0, g = 0, b = 0] = probe.getImageData(0, 0, 1, 1).data;
  return new Color().setRGB(r / 255, g / 255, b / 255, 'srgb');
};

const token = (name: ColorToken): Color => toColor(readToken(name));

/** Scene colours from the active theme's tokens; recomputed when the theme changes. */
export const usePalette = (): Palette => {
  const { theme } = useTheme();
  return useMemo(
    () => ({
      body: token('content-muted'),
      highlight: token('accent'),
      floor: token('surface-2'),
      mat: token('surface-3'),
      prop: token('content-secondary'),
    }),
    // The theme is the only input: tokens are read from the DOM for the theme now applied.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [theme],
  );
};

const RADIUS = 4;

/**
 * SVG path of a column segment. The top segment gets 4 px rounded corners (the data end); every
 * other edge stays square, so the column sits flat on the baseline.
 */
export const columnPath = (
  x: number,
  y: number,
  width: number,
  height: number,
  isRounded: boolean,
): string => {
  const h = Math.max(height, 0);
  const r = isRounded ? Math.min(RADIUS, width / 2, h) : 0;
  const bottom = y + h;
  return [
    `M${String(x)},${String(bottom)}`,
    `V${String(y + r)}`,
    `Q${String(x)},${String(y)} ${String(x + r)},${String(y)}`,
    `H${String(x + width - r)}`,
    `Q${String(x + width)},${String(y)} ${String(x + width)},${String(y + r)}`,
    `V${String(bottom)}`,
    'Z',
  ].join(' ');
};

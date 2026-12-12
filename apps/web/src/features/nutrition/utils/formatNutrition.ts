const INTEGER = new Intl.NumberFormat('en', { maximumFractionDigits: 0 });
const ONE_DECIMAL = new Intl.NumberFormat('en', { maximumFractionDigits: 1 });

export const formatKcal = (value: number): string => INTEGER.format(Math.round(value));
export const formatGrams = (value: number): string => ONE_DECIMAL.format(value);
/** "120 g" or "250 ml". */
export const formatAmount = (value: number, unit: string): string =>
  `${ONE_DECIMAL.format(value)} ${unit === 'ml' ? 'ml' : 'g'}`;

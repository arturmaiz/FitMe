import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

/** tailwind-merge needs the custom type scale, or `text-title` would clash with text colors. */
const twMerge = extendTailwindMerge({
  extend: {
    theme: { text: ['caption', 'body', 'title-sm', 'title', 'headline', 'display'] },
  },
});

/** Joins class names and resolves Tailwind conflicts (the last class wins). */
export const cn = (...inputs: ClassValue[]): string => twMerge(clsx(inputs));

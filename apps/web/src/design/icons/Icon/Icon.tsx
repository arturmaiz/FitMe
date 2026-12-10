import { type SVGProps } from 'react';

import { cn } from '@shared/utils/cn';

import { ICON_PATHS, type IconName } from './iconPaths';

interface IconProps extends Omit<SVGProps<SVGSVGElement>, 'name'> {
  name: IconName;
  size?: number;
  /** An accessible name. Without one the icon is decorative and hidden from assistive tech. */
  label?: string;
}

export const Icon = ({ name, size = 20, label, className, ...props }: IconProps) => (
  <svg
    viewBox="0 0 24 24"
    width={size}
    height={size}
    fill="none"
    stroke="currentColor"
    strokeWidth={1.75}
    strokeLinecap="round"
    strokeLinejoin="round"
    role={label ? 'img' : undefined}
    aria-label={label}
    aria-hidden={label ? undefined : true}
    className={cn('shrink-0', className)}
    {...props}
  >
    {ICON_PATHS[name].map((d) => (
      <path key={d} d={d} />
    ))}
  </svg>
);

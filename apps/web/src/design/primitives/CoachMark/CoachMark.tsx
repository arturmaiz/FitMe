import { m } from 'motion/react';
import { useLayoutEffect, useRef } from 'react';

import { DURATION, EASING, useReducedMotionPref } from '../../motion';

// A folded loop of training tape. Draw once at high resolution, then animate the layer.
export const CoachMark = ({
  size = 96,
  isThinking = false,
}: {
  size?: number;
  isThinking?: boolean;
}) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const { shouldReduceMotion } = useReducedMotionPref();
  useLayoutEffect(() => {
    const ctx = ref.current?.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, 400, 400);
    const bands = 360;
    const palette = [
      '#2751e6',
      '#33dcc4',
      '#51e1fb',
      '#6377ff',
      '#9744df',
      '#fa82bf',
      '#9570ff',
      '#2751e6',
    ];
    const gradient = ctx.createLinearGradient(0, 0, bands, 0);
    palette.forEach((color, index) => {
      gradient.addColorStop(index / (palette.length - 1), color);
    });
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, bands, 1);
    const spectrum = ctx.getImageData(0, 0, bands, 1).data;
    ctx.clearRect(0, 0, bands, 1);
    const strips = Array.from({ length: bands }, (_, index) => {
      const angle = (index * 2 * Math.PI) / bands;
      const twist = angle * 1.5 + 0.4;
      const radius = 115 + 23 * Math.sin(3 * angle + 0.6);
      const depth = Math.sin(3 * angle);
      const x = 200 + radius * Math.cos(angle);
      const y = 200 + radius * Math.sin(angle);
      const width = 47 * Math.cos(twist);
      const dx = width * Math.cos(angle) + 22 * Math.sin(twist);
      const dy = width * Math.sin(angle) - 30 * Math.sin(twist);
      return { index, depth, x, y, dx, dy };
    });
    for (const { index, depth, x, y, dx, dy } of [...strips].sort((a, b) => a.depth - b.depth)) {
      const next = strips[(index + 1) % bands];
      if (!next) continue;
      const rgb = spectrum.slice(index * 4, index * 4 + 3);
      const shade = (light: number) =>
        'rgb(' + Array.from(rgb, (channel) => Math.round(channel * light)).join(' ') + ')';
      const fill = ctx.createLinearGradient(x - dx, y - dy, x + dx, y + dy);
      fill.addColorStop(0, shade(1.18 + 0.14 * depth));
      fill.addColorStop(0.52, shade(0.99 + 0.16 * depth));
      fill.addColorStop(1, shade(0.75 + 0.22 * depth));
      ctx.beginPath();
      ctx.moveTo(x - dx, y - dy);
      ctx.lineTo(next.x - next.dx, next.y - next.dy);
      ctx.lineTo(next.x + next.dx, next.y + next.dy);
      ctx.lineTo(x + dx, y + dy);
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.strokeStyle = fill;
      ctx.fill();
      ctx.stroke();
    }
  }, []);
  return (
    <m.canvas
      ref={ref}
      width={400}
      height={400}
      aria-hidden
      style={{ width: size, height: size }}
      initial={{ scale: 0.82, rotate: -32, opacity: 0 }}
      animate={
        isThinking && !shouldReduceMotion
          ? { rotate: 360, scale: [1, 1.12, 1], opacity: 1 }
          : { rotate: 0, scale: 1, opacity: 1 }
      }
      transition={
        isThinking && !shouldReduceMotion
          ? { repeat: Infinity, duration: 2.4, ease: 'linear' }
          : { duration: DURATION.hero, ease: EASING.standard }
      }
    />
  );
};

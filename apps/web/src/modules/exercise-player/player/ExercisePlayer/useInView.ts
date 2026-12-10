import { type RefObject, useEffect, useState } from 'react';

/** Whether the element is on screen, so the canvas renders only while someone can see it. */
export const useInView = (ref: RefObject<HTMLElement | null>): boolean => {
  const [isInView, setIsInView] = useState(false);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => {
      setIsInView(entry?.isIntersecting ?? false);
    });
    observer.observe(element);
    return () => {
      observer.disconnect();
    };
  }, [ref]);
  return isInView;
};

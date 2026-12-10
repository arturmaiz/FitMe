import type { ReactNode } from 'react';

interface ShowcaseSectionProps {
  id: string;
  title: string;
  children: ReactNode;
}

export const ShowcaseSection = ({ id, title, children }: ShowcaseSectionProps) => (
  <section aria-labelledby={id} className="flex flex-col gap-5 border-t border-border/60 py-10">
    <h2 id={id} className="text-title font-semibold tracking-tight">
      {title}
    </h2>
    {children}
  </section>
);

export const ShowcaseRow = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="flex flex-col gap-2">
    <h3 className="text-caption font-medium tracking-wide text-content-muted uppercase">{label}</h3>
    <div className="flex flex-wrap items-center gap-3">{children}</div>
  </div>
);

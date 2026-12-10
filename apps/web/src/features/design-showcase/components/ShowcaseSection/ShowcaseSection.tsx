import { type ReactNode } from 'react';

interface ShowcaseSectionProps {
  id: string;
  title: string;
  description: string;
  children: ReactNode;
}

export const ShowcaseSection = ({ id, title, description, children }: ShowcaseSectionProps) => (
  <section aria-labelledby={id} className="flex flex-col gap-4">
    <div>
      <h2 id={id} className="text-xl font-semibold tracking-tight">
        {title}
      </h2>
      <p className="text-content-secondary text-sm">{description}</p>
    </div>
    {children}
  </section>
);

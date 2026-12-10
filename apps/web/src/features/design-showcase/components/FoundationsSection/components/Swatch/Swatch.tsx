export const Swatch = ({ name, color }: { name: string; color: string }) => (
  <div className="flex flex-col gap-1.5">
    <span className="border-border h-14 rounded-xl border" style={{ backgroundColor: color }} />
    <code className="text-content-secondary font-mono text-xs">{name}</code>
  </div>
);

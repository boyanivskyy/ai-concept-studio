import type { ReactNode } from 'react';

type CalloutVariant = 'mental' | 'formula' | 'warning' | 'takeaway';

interface CalloutProps {
  variant: CalloutVariant;
  label: string;
  children: ReactNode;
}

export function Callout({ variant, label, children }: CalloutProps) {
  return (
    <aside className={`callout callout--${variant}`}>
      <div className="callout__label">{label}</div>
      <div className="callout__body">{children}</div>
    </aside>
  );
}

import type { ReactNode } from 'react';

interface InteractiveFrameProps {
  title: string;
  hint?: string;
  children: ReactNode;
}

export function InteractiveFrame({
  title,
  hint,
  children,
}: InteractiveFrameProps) {
  return (
    <div className="lab-frame">
      <div className="lab-frame__bar">
        <div className="lab-frame__title">
          <span className="lab-frame__dot" aria-hidden="true" />
          <span>{title}</span>
        </div>
        {hint && <span className="lab-frame__hint">{hint}</span>}
      </div>
      <div className="lab-frame__body">{children}</div>
    </div>
  );
}

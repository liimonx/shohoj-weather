import type { ReactNode, HTMLAttributes } from 'react';

interface DashboardGridProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

export function DashboardGrid({ children, className = '', ...props }: DashboardGridProps) {
  return (
    <div className={`u-grid u-gap-6 u-w-100 ${className}`} style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))' }} {...props}>
      {children}
    </div>
  );
}

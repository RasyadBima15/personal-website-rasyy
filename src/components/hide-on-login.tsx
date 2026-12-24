'use client';

import { usePathname } from 'next/navigation';

// The public header and footer do not belong in the admin area, which has its own sidebar
export function HideOnAdmin({ children }: { children: React.ReactNode }) {
  return usePathname().startsWith('/admin') ? null : <>{children}</>;
}

import type { ReactNode } from 'react';

interface VerificationBannerProps {
  label: string;
  children: ReactNode;
  action: ReactNode;
}

/** Full-width strip under the header asking the signed-in user to verify something. */
export function VerificationBanner({ label, children, action }: VerificationBannerProps) {
  return (
    <section aria-label={label} className="border-b border-line bg-lane/20">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <output className="block text-sm">{children}</output>
        {action}
      </div>
    </section>
  );
}

import type { ReactNode } from 'react';

/** Shown where an action needs a verification first, e.g. above the listing form. */
export function VerificationAlert({ message, action }: { message: string; action: ReactNode }) {
  return (
    <div
      role="alert"
      className="flex flex-wrap items-center justify-between gap-3 rounded-md border-l-4 border-lane bg-lane/15 px-4 py-3 text-sm"
    >
      <p className="font-medium">{message}</p>
      {action}
    </div>
  );
}

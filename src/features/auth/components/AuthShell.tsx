import type { ReactNode } from 'react';
import bmw3 from '@/assets/cars/bmw-3.webp';
import { PlateMark } from '@/shared/components/PlateMark';
import { appName } from '@/shared/config/env';

interface AuthShellProps {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer: ReactNode;
}

const ACCOUNT_BENEFITS = [
  'Beğendiğin ilanları favorilerine ekle',
  'Aracını dakikalar içinde ilana koy, satınca tek tıkla işaretle',
  'İletişim bilgilerini tek yerden güncel tut',
];

export function AuthShell({ title, subtitle, children, footer }: AuthShellProps) {
  return (
    <div className="mx-auto grid w-full max-w-5xl gap-8 px-4 py-10 sm:py-14 lg:grid-cols-[0.9fr_1fr] lg:gap-0">
      <aside className="relative hidden overflow-hidden rounded-l-2xl bg-asphalt p-10 pb-44 text-white lg:block">
        <PlateMark text={appName.split('.')[0] ?? appName} />
        <p className="mt-10 max-w-xs font-display text-3xl leading-tight font-semibold">
          Hesabınla ilanlarını ve aramalarını tek yerden yönet.
        </p>
        <ul className="mt-8 space-y-4 text-white/80">
          {ACCOUNT_BENEFITS.map((benefit) => (
            <li key={benefit} className="flex gap-3">
              <span aria-hidden="true" className="mt-2.5 h-1 w-4 shrink-0 bg-lane" />
              {benefit}
            </li>
          ))}
        </ul>
        <div aria-hidden="true" className="absolute right-6 bottom-12 w-72">
          <span className="car-shadow absolute inset-x-[2%] -bottom-2 h-5" />
          <img src={bmw3} alt="" width={560} height={174} className="relative w-full" />
        </div>
        <span aria-hidden="true" className="lane-dashes absolute inset-x-0 bottom-8 h-1" />
      </aside>

      <section className="rounded-2xl bg-paper p-6 shadow-card sm:p-10 lg:rounded-l-none">
        <h1 className="font-display text-4xl font-bold tracking-tight">{title}</h1>
        <p className="mt-2 text-muted">{subtitle}</p>
        <div className="mt-8">{children}</div>
        <div className="mt-8 border-t border-line pt-6 text-sm text-muted">{footer}</div>
      </section>
    </div>
  );
}

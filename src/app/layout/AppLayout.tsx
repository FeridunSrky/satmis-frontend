import { useRef } from 'react';
import { Outlet, ScrollRestoration } from 'react-router-dom';
import { EmailVerificationBanner } from '@/features/auth/components/EmailVerificationBanner';
import { PhoneVerificationBanner } from '@/features/auth/components/PhoneVerificationBanner';
import { PhoneVerificationDialog } from '@/features/auth/components/PhoneVerificationDialog';
import { Footer } from './Footer';
import { Header } from './Header';
import { usePageTransition } from './usePageTransition';

export function AppLayout() {
  const mainRef = useRef<HTMLElement>(null);
  usePageTransition(mainRef);

  return (
    <div className="flex min-h-dvh flex-col overflow-x-clip">
      <a
        href="#main-content"
        className="sr-only z-50 rounded-md bg-paper px-4 py-2 font-semibold focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        İçeriğe geç
      </a>
      <Header />
      <EmailVerificationBanner />
      <PhoneVerificationBanner />
      <main ref={mainRef} id="main-content" className="flex flex-1 flex-col">
        <Outlet />
      </main>
      <Footer />
      <PhoneVerificationDialog />
      <ScrollRestoration />
    </div>
  );
}

import { useRef, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useAuthStore } from '@/features/auth/authStore';
import { ButtonLink } from '@/shared/components/Button';
import { PlateMark } from '@/shared/components/PlateMark';
import { appName } from '@/shared/config/env';
import { useDismiss } from '@/shared/hooks/useDismiss';
import { cn } from '@/shared/lib/cn';
import { HeaderSearch } from './HeaderSearch';
import { MobileNav } from './MobileNav';
import { navLinkClassName } from './navLinkClassName';
import { UserMenu } from './UserMenu';

const plateText = appName.split('.')[0] ?? appName;

const menuBarClassName =
  'h-0.5 rounded bg-ink transition-[rotate,translate,opacity] duration-200 ease-out';

export function Header() {
  const status = useAuthStore((state) => state.status);
  const user = useAuthStore((state) => state.user);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  useDismiss(headerRef, isMobileNavOpen, () => setIsMobileNavOpen(false));

  return (
    <header ref={headerRef} className="material sticky top-0 z-30">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4">
        <Link to="/" aria-label={`${appName} ana sayfa`} className="shrink-0 rounded-md">
          <PlateMark text={plateText} />
        </Link>
        <nav aria-label="Ana menü" className="hidden shrink-0 md:block">
          <NavLink to="/ilanlar" className={navLinkClassName}>
            İlanlar
          </NavLink>
          <NavLink to="/satilmis-araclar" className={navLinkClassName}>
            Satılmış Araçlar
          </NavLink>
          {user?.role === 'ADMIN' && (
            <NavLink to="/admin" className={navLinkClassName}>
              Yönetim
            </NavLink>
          )}
        </nav>
        <HeaderSearch className="hidden max-w-sm flex-1 md:block" />

        <div className="ml-auto hidden items-center gap-2 md:flex">
          {status === 'authenticated' && user && (
            <>
              <ButtonLink to="/ilan-ver">İlan ver</ButtonLink>
              <UserMenu user={user} />
            </>
          )}
          {status === 'anonymous' && (
            <>
              <ButtonLink to="/giris" variant="ghost">
                Giriş yap
              </ButtonLink>
              <ButtonLink to="/kayit">Kayıt ol</ButtonLink>
            </>
          )}
        </div>

        <button
          type="button"
          className="ml-auto press grid size-10 place-items-center rounded-full hover:bg-ink/5 md:hidden"
          aria-expanded={isMobileNavOpen}
          aria-controls="mobile-nav"
          aria-label={isMobileNavOpen ? 'Menüyü kapat' : 'Menüyü aç'}
          onClick={() => setIsMobileNavOpen((open) => !open)}
        >
          <span aria-hidden="true" className="flex w-5 flex-col gap-1">
            <span
              className={cn(menuBarClassName, isMobileNavOpen && 'translate-y-1.5 rotate-45')}
            />
            <span className={cn(menuBarClassName, isMobileNavOpen && 'opacity-0')} />
            <span
              className={cn(menuBarClassName, isMobileNavOpen && '-translate-y-1.5 -rotate-45')}
            />
          </span>
        </button>
      </div>
      <MobileNav
        id="mobile-nav"
        isOpen={isMobileNavOpen}
        onNavigate={() => setIsMobileNavOpen(false)}
      />
    </header>
  );
}

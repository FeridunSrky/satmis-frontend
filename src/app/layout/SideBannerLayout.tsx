import { Link, Outlet, useLocation } from 'react-router-dom';
import carKey from '@/assets/banners/car-key.webp';
import handshake from '@/assets/banners/handshake.webp';
import { buttonClassName } from '@/shared/components/buttonStyles';
import { cn } from '@/shared/lib/cn';

interface Banner {
  photo: string;
  title: string;
  text: string;
  linkLabel: string;
  to: string;
}

const SELL_BANNER: Banner = {
  photo: handshake,
  title: 'Aracını güvenle sat',
  text: 'İlanını oluştur, alıcı sana doğrudan ulaşsın.',
  linkLabel: 'Aracını ilana koy',
  to: '/ilan-ver',
};

const SOLD_PRICES_BANNER: Banner = {
  photo: carKey,
  title: 'Satılan araçlar kaça gitti?',
  text: 'Fiyat vermeden önce gerçek satışlara bak.',
  linkLabel: 'Satışları gör',
  to: '/satilmis-araclar',
};

const FOR_SALE_BANNER: Banner = {
  photo: carKey,
  title: 'Sıradaki anahtar senin olsun',
  text: 'Satıştaki araçlara göz at, sana uyanı bul.',
  linkLabel: 'Araçlara göz at',
  to: '/ilanlar',
};

/**
 * Fills the empty gutters beside the listing pages with the site's own promotions. They only
 * appear where the screen is wider than the content, so they never narrow or cover the page.
 */
export function SideBannerLayout() {
  const { pathname } = useLocation();
  // Promoting the page the visitor is already on would be a dead link
  const isOnSoldPages = pathname.startsWith(SOLD_PRICES_BANNER.to);

  return (
    <div className="relative flex flex-1 flex-col 2xl:min-h-[calc(100dvh-4rem)]">
      <Outlet />
      <SideBanner side="left" banner={SELL_BANNER} />
      <SideBanner side="right" banner={isOnSoldPages ? FOR_SALE_BANNER : SOLD_PRICES_BANNER} />
    </div>
  );
}

function SideBanner({ side, banner }: { side: 'left' | 'right'; banner: Banner }) {
  return (
    <aside
      aria-label={banner.title}
      className={cn(
        'absolute inset-y-0 hidden w-[calc((100%-72rem)/2)] 2xl:block',
        side === 'left' ? 'left-0' : 'right-0',
      )}
    >
      {/* Runs from the header to the bottom of the screen and stays there on scroll */}
      <div className="group sticky top-16 mx-auto w-4/5 max-w-76 min-w-44 h-[calc(100dvh-4rem)] p-0.5 text-white">
        <div className="flex h-full flex-col overflow-hidden rounded-[2.4rem] bg-asphalt">
          <div className="relative min-h-0 flex-1 overflow-hidden">
            <img
              src={banner.photo}
              alt=""
              loading="lazy"
              className="size-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
            />
            <span
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 h-1/3 bg-linear-to-t from-asphalt to-transparent"
            />
          </div>
          {/* An inner glow in the page colour melts the edges and rounded corners into the page. Its
              spread must match its blur, or a faint outline stays visible */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 rounded-[2.5rem] shadow-[inset_0_0_10px_10px_var(--color-surface)] min-[112rem]:shadow-[inset_0_0_18px_18px_var(--color-surface)]"
          />
          <div className="z-20 mx-auto w-full max-w-80 p-6 pb-12 min-[112rem]:px-10">
            <p className="font-display text-2xl leading-tight min-[112rem]:text-4xl font-bold text-balance">
              {banner.title}
            </p>
            <p className="mt-2 text-sm text-white/75 min-[112rem]:text-base">{banner.text}</p>
            {/* The link covers the whole banner */}
            <Link
              to={banner.to}
              className={cn(
                buttonClassName({ fullWidth: true }),
                'mt-4 px-2 after:absolute after:inset-0',
              )}
            >
              {banner.linkLabel}
            </Link>
          </div>
        </div>
      </div>
    </aside>
  );
}

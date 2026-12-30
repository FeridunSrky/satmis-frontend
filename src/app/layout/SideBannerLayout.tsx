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
    <div className="relative flex flex-1 flex-col 2xl:min-h-[44rem]">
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
        'absolute inset-y-0 hidden w-[calc((100%-72rem)/2)] px-2 py-10 2xl:block',
        side === 'left' ? 'left-0' : 'right-0',
      )}
    >
      <div className="press group sticky top-24 mx-auto flex h-[min(36rem,calc(100dvh-8rem))] max-w-60 flex-col overflow-hidden rounded-2xl bg-asphalt text-white shadow-card hover:shadow-card-hover">
        <div className="min-h-0 flex-1 overflow-hidden">
          <img
            src={banner.photo}
            alt=""
            loading="lazy"
            className="size-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        </div>
        <div className="p-4">
          <p className="font-display text-2xl leading-tight font-bold text-balance">
            {banner.title}
          </p>
          <p className="mt-2 text-sm text-white/75">{banner.text}</p>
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
    </aside>
  );
}

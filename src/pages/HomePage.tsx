import { Link } from 'react-router-dom';
import { useAuthStore } from '@/features/auth/authStore';
import { BODY_TYPE_PHOTOS } from '@/features/home/bodyTypePhotos';
import { CarConvoy } from '@/features/home/components/CarConvoy';
import { ButtonLink } from '@/shared/components/Button';
import { PlateMark } from '@/shared/components/PlateMark';
import { BODY_TYPES } from '@/shared/config/bodyTypes';
import { appName } from '@/shared/config/env';

const LISTING_STEPS = [
  {
    title: 'İlanını oluştur',
    text: 'Marka, model, kilometre ve fotoğrafları gir. Fiyatı TL, dolar ya da euro olarak belirle.',
  },
  {
    title: 'Onaydan geçsin',
    text: 'Ekibimiz ilanını kontrol eder; onaylanınca aramalarda marka, konum ve fiyatla bulunur.',
  },
  {
    title: 'Satınca işaretle',
    text: 'İstediğin zaman yayından kaldır ya da tek tıkla “Satıldı” olarak işaretle.',
  },
];

export function HomePage() {
  const isAuthenticated = useAuthStore((state) => state.status === 'authenticated');

  return (
    <>
      <section className="relative overflow-hidden bg-asphalt text-white [--metre:max(2.6rem,3.84vw)]">
        <CarConvoy />
        <div className="relative mx-auto grid max-w-6xl gap-12 px-4 pt-14 pb-[calc(var(--metre)*5.4)] sm:pt-20 lg:grid-cols-[1.2fr_1fr] lg:items-center">
          <div>
            <h1 className="max-w-xl font-display text-5xl leading-[0.95] font-bold tracking-tight sm:text-7xl">
              Sıradaki aracın bu yolun üstünde.
            </h1>
            <p className="mt-6 max-w-md text-lg text-white/85">
              Sahibinden, galeriden ve yetkili bayiden satılık araçları marka, model ve kasa tipine
              göre karşılaştır.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <ButtonLink to="/ilanlar" size="lg">
                Satılık araçları gör
              </ButtonLink>
              {isAuthenticated ? (
                <ButtonLink to="/ilan-ver" size="lg" variant="onDark">
                  İlan ver
                </ButtonLink>
              ) : (
                <ButtonLink to="/kayit" size="lg" variant="onDark">
                  Ücretsiz hesap oluştur
                </ButtonLink>
              )}
            </div>
          </div>
          <div className="flex justify-center lg:justify-end">
            <PlateMark
              text={appName.split('.')[0] ?? appName}
              size="lg"
              className="animate-plate-in"
            />
          </div>
        </div>
      </section>

      <section aria-labelledby="body-types-title" className="mx-auto w-full max-w-6xl px-4 py-16">
        <h2 id="body-types-title" className="font-display text-3xl font-bold sm:text-4xl">
          Kasa tipine göre göz at
        </h2>
        <ul className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
          {BODY_TYPES.map((bodyType) => (
            <li key={bodyType.value}>
              <Link
                to={`/ilanlar?kasa=${bodyType.slug}`}
                className="press group flex h-full flex-col overflow-hidden rounded-2xl bg-paper shadow-card hover:shadow-card-hover"
              >
                <img
                  src={BODY_TYPE_PHOTOS[bodyType.value]}
                  alt=""
                  width={640}
                  height={400}
                  loading="lazy"
                  className="aspect-[8/5] w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
                <span className="relative flex flex-1 flex-col bg-paper p-4">
                  <span className="font-display text-2xl font-semibold group-hover:text-brand-700">
                    {bodyType.label}
                  </span>
                  <span className="mt-1 text-sm text-muted">{bodyType.description}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="steps-title" className="bg-paper">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <h2 id="steps-title" className="font-display text-3xl font-bold sm:text-4xl">
            İlanın nasıl yayına girer?
          </h2>
          <ol className="mt-10 grid gap-10 md:grid-cols-3 md:gap-8">
            {LISTING_STEPS.map((step, index) => (
              <li key={step.title} className="border-t-2 border-ink/10 pt-5">
                <span className="font-display text-5xl font-bold text-brand-600">{index + 1}</span>
                <h3 className="mt-2 text-lg font-semibold">{step.title}</h3>
                <p className="mt-2 text-muted">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}

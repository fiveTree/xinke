import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Factory,
  Globe2,
  Mail,
  MessageSquare,
  Phone,
  Youtube,
} from 'lucide-react';
import { isLocale } from '@/i18n/config';
import { getDictionary } from '@/i18n';
import { getLatestArticles } from '@/lib/articles-store';
import { getSiteConfig } from '@/lib/site-config';
import { notFound } from 'next/navigation';
import { HeroSlider } from '@/components/home/hero-slider';
import { SectionHeading } from '@/components/section-heading';
import { Reveal } from '@/components/reveal';
import { ContactForm } from '@/components/contact-form';

const strengthIcons = [Globe2, Factory, CheckCircle2];

export default async function HomePage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dict = getDictionary(lang);
  const latestNews = await getLatestArticles(lang, 'news', 3);
  const siteConfig = await getSiteConfig();
  const videoEnabled = siteConfig.home_video_enabled && siteConfig.home_video_id.trim().length > 0;

  const faqLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: dict.seo.faq.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: item.a },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }}
      />
      {/* Hero */}
      <HeroSlider slides={dict.hero.slides} />

      {/* Strengths */}
      <section className="border-b border-line bg-white">
        <div className="mx-auto grid max-w-7xl gap-5 px-4 py-12 sm:px-6 lg:grid-cols-3 lg:gap-8 lg:px-8 lg:py-16">
          {dict.strengths.items.map((item, i) => {
            const Icon = strengthIcons[i % strengthIcons.length];
            return (
              <Reveal key={item.title} delay={i * 120}>
                <div className="flex h-full gap-4 border border-line bg-paper p-6 lg:p-8">
                  <span className="flex size-12 shrink-0 items-center justify-center bg-amber/15 text-amber-dark clip-corner">
                    <Icon className="size-6" />
                  </span>
                  <div>
                    <h3 className="font-display text-lg leading-snug font-semibold text-pine">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-ink/60">
                      {item.description}
                    </p>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* About */}
      <section className="py-16 lg:py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-8">
          <Reveal>
            <div className="relative">
              <div className="relative aspect-[4/3] overflow-hidden">
                <Image
                  src="/about-factory.jpg"
                  alt={dict.about.eyebrow}
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
              <div className="absolute -right-3 -bottom-3 hidden bg-amber px-6 py-4 text-pine-deep clip-corner sm:block">
                <p className="font-display text-3xl font-bold">{dict.about.stats[0].value}</p>
                <p className="text-xs tracking-widest uppercase">{dict.about.stats[0].label}</p>
              </div>
            </div>
          </Reveal>
          <div>
            <Reveal>
              <p className="font-display text-sm font-semibold tracking-[0.25em] text-amber-dark uppercase">
                {dict.about.eyebrow}
              </p>
              <h2 className="mt-3 font-display text-3xl leading-tight font-semibold text-pine uppercase sm:text-4xl">
                {dict.about.heading}
              </h2>
            </Reveal>
            {dict.about.paragraphs.map((p) => (
              <Reveal key={p.slice(0, 24)}>
                <p className="mt-5 leading-relaxed text-ink/70">{p}</p>
              </Reveal>
            ))}
            <Reveal>
              <div className="mt-8 grid grid-cols-2 gap-px bg-line sm:grid-cols-4">
                {dict.about.stats.map((stat) => (
                  <div key={stat.label} className="bg-white px-4 py-5">
                    <p className="font-display text-3xl font-bold text-amber-dark">
                      {stat.value}
                    </p>
                    <p className="mt-1 text-xs leading-snug text-ink/60">
                      {stat.label}
                    </p>
                  </div>
                ))}
              </div>
            </Reveal>
            <Reveal>
              <Link
                href={`/${lang}/about`}
                className="mt-8 inline-flex h-12 items-center gap-2 bg-pine px-7 font-display text-sm font-semibold tracking-widest text-white uppercase transition-colors clip-corner hover:bg-pine-light"
              >
                {dict.about.cta}
                <ArrowRight className="size-4" />
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Factory video */}
      {videoEnabled && (
        <section className="bg-sand py-16 lg:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <SectionHeading
              eyebrow={dict.homeVideo.eyebrow}
              heading={dict.homeVideo.title}
              description={dict.homeVideo.description}
              align="center"
            />
            <Reveal delay={120}>
              <div className="relative mx-auto mt-10 aspect-video max-w-4xl overflow-hidden border border-line bg-ink shadow-lg">
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${siteConfig.home_video_id}`}
                  title={dict.homeVideo.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="absolute inset-0 size-full"
                />
              </div>
              <div className="mt-6 text-center">
                <a
                  href={siteConfig.home_video_channel}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 items-center gap-2 bg-amber px-6 font-display text-sm font-semibold tracking-widest text-pine-deep uppercase transition-colors clip-corner hover:bg-amber-dark"
                >
                  <Youtube className="size-4" />
                  {dict.homeVideo.watchLabel}
                </a>
              </div>
            </Reveal>
          </div>
        </section>
      )}

      {/* Hot product */}
      <section className="bg-sand py-16 lg:py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-8">
          <div className="order-2 lg:order-1">
            <Reveal>
              <p className="font-display text-sm font-semibold tracking-[0.25em] text-amber-dark uppercase">
                {dict.hotProduct.eyebrow}
              </p>
              <h2 className="mt-3 font-display text-3xl leading-tight font-semibold text-pine uppercase sm:text-4xl">
                {dict.hotProduct.title}
              </h2>
              <p className="mt-5 leading-relaxed text-ink/70">
                {dict.hotProduct.description}
              </p>
            </Reveal>
            <ul className="mt-6 space-y-3">
              {dict.hotProduct.features.map((feature, i) => (
                <Reveal key={feature} delay={i * 80}>
                  <li className="flex items-start gap-3 text-sm text-ink/80 sm:text-base">
                    <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-amber-dark" />
                    {feature}
                  </li>
                </Reveal>
              ))}
            </ul>
            <Reveal>
              <Link
                href={`/${lang}/products/bio-850`}
                className="mt-8 inline-flex h-12 items-center gap-2 bg-amber px-7 font-display text-sm font-semibold tracking-widest text-pine-deep uppercase transition-colors clip-corner hover:bg-amber-dark"
              >
                {dict.hotProduct.cta}
                <ArrowRight className="size-4" />
              </Link>
            </Reveal>
          </div>
          <Reveal className="order-1 lg:order-2">
            <div className="relative aspect-square overflow-hidden bg-white">
              <Image
                src={dict.hotProduct.image}
                alt={dict.hotProduct.title}
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
              <span className="absolute top-4 left-4 bg-amber px-3 py-1 font-display text-xs font-semibold tracking-widest text-pine-deep uppercase">
                {dict.hotProduct.eyebrow}
              </span>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Products */}
      <section className="py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow={dict.products.eyebrow}
            heading={dict.products.heading}
            description={dict.products.description}
            align="left"
            cta={{ href: `/${lang}/products`, label: dict.products.cta }}
          />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {dict.products.categories.map((category, i) => (
              <Reveal key={category.id} delay={(i % 4) * 100}>
                <Link
                  href={`/${lang}/products#${category.id}`}
                  className="group flex h-full flex-col border-t-2 border-amber bg-white transition-shadow hover:shadow-xl hover:shadow-pine/10"
                >
                  <div className="relative aspect-[4/3] overflow-hidden">
                    <Image
                      src={category.image}
                      alt={category.name}
                      fill
                      loading="lazy"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <h3 className="font-display text-lg leading-snug font-semibold text-pine uppercase transition-colors group-hover:text-amber-dark">
                      {category.name}
                    </h3>
                    <p className="mt-3 line-clamp-3 flex-1 text-sm leading-relaxed text-ink/60">
                      {category.desc}
                    </p>
                    <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-amber-dark">
                      {dict.products.readMore}
                      <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
                    </span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Solutions / categories */}
      <section className="bg-sand py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow={dict.solutions.eyebrow}
            heading={dict.solutions.listHeading}
            description={dict.solutions.listDescription}
          />
          <div className="grid gap-6 lg:grid-cols-2">
            {(['animal-feed', 'biomass'] as const).map((catId, i) => {
              const cat = dict.solutions.categories[catId];
              return (
                <Reveal key={catId} delay={i * 120}>
                  <Link
                    href={`/${lang}/solutions/list#${catId}`}
                    className="group relative block aspect-[4/3] overflow-hidden border border-line bg-white shadow-sm sm:aspect-[16/10]"
                  >
                    <Image
                      src={cat.image}
                      alt={cat.name}
                      fill
                      loading="lazy"
                      sizes="(max-width: 1024px) 100vw, 50vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/35 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
                      <div className="mb-3 flex max-w-md flex-wrap gap-1.5">
                        {cat.tags.map((tag) => (
                          <span
                            key={tag}
                            className="border border-white/25 bg-white/10 px-2 py-0.5 text-xs text-white/90 backdrop-blur-sm"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                      <h3 className="font-display text-2xl font-semibold text-white uppercase sm:text-3xl">
                        {cat.name}
                      </h3>
                      <p className="mt-2 hidden max-w-md text-sm leading-relaxed text-white/75 sm:block">
                        {cat.desc}
                      </p>
                      <span className="mt-5 inline-flex items-center gap-2 bg-amber px-5 py-2.5 font-display text-xs font-semibold tracking-widest text-pine-deep uppercase transition-colors clip-corner group-hover:bg-amber-dark">
                        {dict.solutions.viewSolutions}
                        <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
                      </span>
                    </div>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Technology */}
      <section className="py-16 lg:py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-8">
          <Reveal>
            <div className="relative aspect-[3/2] overflow-hidden">
              <Image
                src={dict.tech.image}
                alt={dict.tech.heading}
                fill
                loading="lazy"
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </Reveal>
          <div>
            <Reveal>
              <p className="font-display text-sm font-semibold tracking-[0.25em] text-amber-dark uppercase">
                {dict.tech.eyebrow}
              </p>
              <h2 className="mt-3 font-display text-3xl leading-tight font-semibold text-pine uppercase sm:text-4xl">
                {dict.tech.heading}
              </h2>
            </Reveal>
            <ul className="mt-6 space-y-4">
              {dict.tech.points.map((point, i) => (
                <Reveal key={point.slice(0, 32)} delay={i * 100}>
                  <li className="flex items-start gap-3 text-sm leading-relaxed text-ink/75 sm:text-base">
                    <Award className="mt-1 size-5 shrink-0 text-amber-dark" />
                    {point}
                  </li>
                </Reveal>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* News */}
      <section className="bg-sand py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow={dict.news.eyebrow}
            heading={dict.news.heading}
            align="left"
            cta={{ href: `/${lang}/news`, label: dict.news.viewAll }}
          />
          <div className="grid gap-6 md:grid-cols-3">
            {latestNews.map((item, i) => (
              <Reveal key={item.slug} delay={i * 100}>
                <article className="group h-full bg-white">
                  <Link
                    href={`/${lang}/news/${item.slug}`}
                    className="relative block aspect-[16/10] overflow-hidden"
                  >
                    <Image
                      src={item.image}
                      alt={item.title}
                      fill
                      loading="lazy"
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <span className="absolute top-4 left-4 bg-pine px-2.5 py-1 text-xs font-semibold tracking-wider text-white uppercase">
                      {item.category}
                    </span>
                  </Link>
                  <div className="p-6">
                    <time className="text-xs font-medium tracking-wider text-ink/50 uppercase">
                      {item.date}
                    </time>
                    <h3 className="mt-2 line-clamp-3 font-display text-lg leading-snug font-semibold text-pine transition-colors group-hover:text-amber-dark">
                      <Link href={`/${lang}/news/${item.slug}`}>{item.title}</Link>
                    </h3>
                    <Link
                      href={`/${lang}/news/${item.slug}`}
                      className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-amber-dark"
                    >
                      {dict.news.readMore}
                      <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
                    </Link>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-white py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <h2 className="font-display text-3xl leading-tight font-semibold text-pine uppercase sm:text-4xl">
              {dict.seo.homeFaqTitle}
            </h2>
          </Reveal>
          <div className="mt-10 grid gap-6 lg:grid-cols-2">
            {dict.seo.faq.map((item, i) => (
              <Reveal key={item.q} delay={(i % 2) * 80}>
                <div className="flex h-full flex-col border border-line bg-paper p-6">
                  <h3 className="font-display text-lg font-semibold text-ink">
                    {item.q}
                  </h3>
                  <p className="mt-3 leading-relaxed text-ink/70">{item.a}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Contact CTA */}
      <section className="bg-white py-16 lg:py-24">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-5 lg:gap-16 lg:px-8">
          <div className="lg:col-span-2">
            <Reveal>
              <h2 className="font-display text-3xl leading-tight font-semibold text-pine uppercase sm:text-4xl">
                {dict.contactCta.heading}
              </h2>
              <p className="mt-4 leading-relaxed text-ink/70">
                {dict.contactCta.description}
              </p>
            </Reveal>
            <div className="mt-8 space-y-5">
              <Reveal delay={80}>
                <div className="flex items-center gap-4">
                  <span className="flex size-12 shrink-0 items-center justify-center bg-amber/15 text-amber-dark clip-corner">
                    <Phone className="size-5" />
                  </span>
                  <div>
                    <p className="text-xs tracking-widest text-ink/50 uppercase">
                      {dict.contactCta.phoneLabel}
                    </p>
                    <a
                      href={`tel:${dict.contactCta.phone.replace(/[^+\d]/g, '')}`}
                      className="font-display text-lg font-semibold text-pine transition-colors hover:text-amber-dark"
                    >
                      {dict.contactCta.phone}
                    </a>
                  </div>
                </div>
              </Reveal>
              <Reveal delay={160}>
                <div className="flex items-center gap-4">
                  <span className="flex size-12 shrink-0 items-center justify-center bg-amber/15 text-amber-dark clip-corner">
                    <Mail className="size-5" />
                  </span>
                  <div>
                    <p className="text-xs tracking-widest text-ink/50 uppercase">
                      {dict.contactCta.emailLabel}
                    </p>
                    <a
                      href={`mailto:${dict.contactCta.email}`}
                      className="font-display text-lg font-semibold text-pine transition-colors hover:text-amber-dark"
                    >
                      {dict.contactCta.email}
                    </a>
                  </div>
                </div>
              </Reveal>
              <Reveal delay={240}>
                <div className="flex items-center gap-4">
                  <span className="flex size-12 shrink-0 items-center justify-center bg-amber/15 text-amber-dark clip-corner">
                    <MessageSquare className="size-5" />
                  </span>
                  <div>
                    <p className="text-xs tracking-widest text-ink/50 uppercase">
                      {dict.contactCta.whatsappLabel}
                    </p>
                    <p className="font-display text-lg font-semibold text-pine">
                      {dict.contactCta.whatsapp}
                    </p>
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
          <Reveal className="lg:col-span-3" delay={120}>
            <div className="border border-line bg-paper p-6 sm:p-8">
              <ContactForm dict={dict.form} />
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}

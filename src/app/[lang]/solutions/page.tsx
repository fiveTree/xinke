import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { notFound } from 'next/navigation';
import { isLocale } from '@/i18n/config';
import { getDictionary } from '@/i18n';
import { PageHero } from '@/components/page-hero';
import { SectionHeading } from '@/components/section-heading';
import { Reveal } from '@/components/reveal';

export default async function SolutionsPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dict = getDictionary(lang);

  return (
    <>
      <PageHero
        lang={lang}
        title={dict.solutionsPage.title}
        subtitle={dict.solutionsPage.subtitle}
        homeLabel={dict.nav.home}
      />

      {/* Process chain */}
      <section className="py-14 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow={dict.solutions.eyebrow}
            heading={dict.solutions.process.heading}
            description={dict.solutions.process.description}
          />
          <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {dict.solutions.process.steps.map((step, i) => (
              <Reveal key={step.name} delay={(i % 3) * 100}>
                <li className="group relative h-full border border-line bg-white p-6 transition-colors hover:border-amber">
                  <span className="font-display text-5xl leading-none font-bold text-sand transition-colors group-hover:text-amber/40">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <h3 className="mt-4 font-display text-xl font-semibold text-pine uppercase">
                    {step.name}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink/60">
                    {step.description}
                  </p>
                  <span className="absolute top-0 left-0 h-0.5 w-10 bg-amber" />
                </li>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* Animal feed solutions */}
      <section className="bg-sand py-14 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow={dict.solutions.animals.eyebrow}
            heading={dict.solutions.animals.heading}
            description={dict.solutions.animals.description}
          />
          <div className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-5">
            {dict.solutions.animals.items.map((animal, i) => (
              <Reveal key={animal.name} delay={(i % 5) * 60}>
                <div className="group relative aspect-[3/4] overflow-hidden border border-line bg-white shadow-sm">
                  <Image
                    src={animal.image}
                    alt={animal.name}
                    fill
                    loading="lazy"
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/20 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-4">
                    <h3 className="font-display text-base font-semibold text-white uppercase">
                      {animal.name}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-white/70">
                      {animal.description}
                    </p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Materials */}
      <section className="bg-white py-14 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow={dict.solutions.eyebrow}
            heading={dict.solutions.heading}
          />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {dict.solutions.materials.map((material, i) => (
              <Reveal key={material.name} delay={(i % 3) * 100}>
                <div className="group relative aspect-[4/3] overflow-hidden border border-line bg-white shadow-sm">
                  <Image
                    src={material.image}
                    alt={material.name}
                    fill
                    loading="lazy"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/25 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-5">
                    <h3 className="font-display text-lg font-semibold text-white uppercase">
                      {material.name}
                    </h3>
                    <p className="mt-1.5 text-sm text-white/70">
                      {material.description}
                    </p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
          <Reveal className="mt-10 text-center">
            <Link
              href={`/${lang}/contact`}
              className="inline-flex h-12 items-center gap-2 bg-amber px-8 font-display text-sm font-semibold tracking-widest text-pine-deep uppercase transition-colors clip-corner hover:bg-amber-dark"
            >
              {dict.contactPage.formTitle}
              <ArrowRight className="size-4" />
            </Link>
          </Reveal>
        </div>
      </section>
    </>
  );
}

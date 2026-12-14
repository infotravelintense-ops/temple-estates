'use client'

import { Header } from './header'
import { Hero } from './hero'
import { EditorialNote } from './editorial-note'
import { PropertyCard } from './property-card'
import { InstitutionalSection } from './institutional-section'
import { TransitionImage } from './transition-image'
import { VideoBreak } from './video-break'
import { BehindPreview } from './behind-preview'
import { EnquirySection } from './enquiry-section'
import { SectionHeading } from './section-heading'
import { CookieBanner } from './cookie-banner'
import { Preloader } from './preloader'
import { ScrollToTop } from './scroll-to-top'
import { motion } from 'framer-motion'
import { useInView } from 'react-intersection-observer'
import Link from 'next/link'
import type { Locale } from '@/lib/i18n'
import { t, getLocalePath } from '@/lib/i18n'

interface HeroSlide {
  id: string
  imageUrl: string
  videoUrl: string | null
}

interface PropertyData {
  name: string
  slug: string
  municipality: string
  location: string
  imageUrl: string
}

interface TeamMember {
  id: string
  name: string
  role: string
  photoUrl: string
}

interface HomeClientProps {
  heroSlides: HeroSlide[]
  properties: PropertyData[]
  teamMembers: TeamMember[]
  locale: Locale
  cmsTexts?: Record<string, string>
}

export function HomeClient({ heroSlides, properties, teamMembers, locale, cmsTexts }: HomeClientProps) {
  // CMS override: use CMS text if available, otherwise fall back to i18n
  const ct = (key: string) => cmsTexts?.[key] || t(key, locale)
  const safeProperties = properties ?? []
  const safeHeroSlides = heroSlides ?? []
  const safeTeam = teamMembers ?? []

  const featuredProperty = safeProperties[0]
  const restProperties = safeProperties.slice(1, 7) // up to 6 more
  // Avoid a dangling empty cell in the 2-col grid: if the count is odd,
  // render the final card full-width so rows are always complete.
  const oddTail = restProperties.length % 2 === 1 ? restProperties[restProperties.length - 1] : null
  const gridProperties = oddTail ? restProperties.slice(0, -1) : restProperties

  return (
    <main className="bg-alabaster">
      <Preloader />
      <Header locale={locale} />
      <Hero slides={safeHeroSlides} />

      <EditorialNote locale={locale} cmsTexts={cmsTexts} />

      {/* Properties section — cinematic featured + editorial grid */}
      <section className="pb-20 md:pb-28 px-6 md:px-10">
        <div className="mx-auto max-w-[1400px]">
          {/* Section title with link */}
          <SectionHeading
            index="01"
            title={t('nav.properties', locale)}
            kicker={t('ui.selected', locale)}
            href={getLocalePath('/properties', locale)}
            viewAllLabel={t('ui.viewAll', locale)}
          />

          {/* Featured property — full width cinematic */}
          {featuredProperty && (
            <div className="mb-16 md:mb-24">
              <PropertyCard
                name={featuredProperty.name}
                slug={featuredProperty.slug}
                municipality={featuredProperty.municipality}
                location={featuredProperty.location}
                imageUrl={featuredProperty.imageUrl}
                index={1}
                locale={locale}
                featured
              />
            </div>
          )}

          {/* Rest in a uniform, aligned editorial grid */}
          {gridProperties.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 md:gap-x-10 gap-y-16 md:gap-y-24">
              {gridProperties.map((p: PropertyData, i: number) => (
                <PropertyCard
                  key={p?.slug ?? i}
                  name={p?.name ?? ''}
                  slug={p?.slug ?? ''}
                  municipality={p?.municipality ?? ''}
                  location={p?.location ?? ''}
                  imageUrl={p?.imageUrl ?? ''}
                  index={i + 2}
                  locale={locale}
                />
              ))}
            </div>
          )}

          {/* Odd leftover — full-width cinematic card so no empty cell remains */}
          {oddTail && (
            <div className="mt-16 md:mt-24">
              <PropertyCard
                name={oddTail.name ?? ''}
                slug={oddTail.slug ?? ''}
                municipality={oddTail.municipality ?? ''}
                location={oddTail.location ?? ''}
                imageUrl={oddTail.imageUrl ?? ''}
                index={gridProperties.length + 2}
                locale={locale}
                featured
              />
            </div>
          )}

          {/* View all link */}
          {safeProperties.length > 7 && (
            <ViewAllLink href={getLocalePath('/properties', locale)} locale={locale} />
          )}
        </div>
      </section>

      {/* Transition — Terraza */}
      <TransitionImage
        src="/assets/transitions/02_TERRAZA_VISTAS_MAR_EDITORIAL_TRANSITION.png"
        alt="Terrace with sea views"
      />

      {/* Institutional — Temple Estates identity */}
      <InstitutionalSection locale={locale} cmsTexts={cmsTexts} />

      {/* Video break — sea-mount cinematic */}
      <VideoBreak src="/assets/videos/sea-mount.mp4" />

      {/* Transition — Wellness */}
      <TransitionImage
        src="/assets/transitions/03_WELLNESS_GYM_INTERIOR_TRANSITION.png"
        alt="Wellness interior"
      />

      {/* Second video — lifestyle */}
      <VideoBreak src="/assets/videos/club-emerald.mp4" aspectRatio="aspect-[16/9]" />

      {/* Behind Temple preview */}
      <BehindPreview locale={locale} members={safeTeam} cmsTexts={cmsTexts} />

      {/* Transition — Vestíbulo */}
      <TransitionImage
        src="/assets/transitions/05_VESTIBULO_ESCULTORICO_INTERIOR_TRANSITION.png"
        alt="Sculptural vestibule"
      />

      {/* Third video — terrace lifestyle */}
      <VideoBreak src="/assets/videos/terrace.mp4" aspectRatio="aspect-[21/7]" />

      {/* Transition — Sunset */}
      <TransitionImage
        src="/assets/transitions/06_TERRAZA_ATARDECER_EDITORIAL_TRANSITION.png"
        alt="Sunset terrace"
      />

      <EnquirySection locale={locale} />
      <CookieBanner locale={locale} />
      <ScrollToTop />
    </main>
  )
}

/* ── Sub-components ─────────────────────────────────── */

function ViewAllLink({ href, locale }: { href: string; locale: Locale }) {
  const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.3 })
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0 }}
      animate={inView ? { opacity: 1 } : {}}
      transition={{ duration: 1, delay: 0.2 }}
      className="mt-16 md:mt-24 flex justify-center"
    >
      <Link
        href={href}
        className="font-body text-[11px] tracking-[0.25em] text-taupe/50 hover:text-ink border border-silver/20 hover:border-ink/20 px-12 py-4 transition-all duration-500 uppercase"
      >
        {t('properties.title', locale)}
      </Link>
    </motion.div>
  )
}

'use client'

import { Header } from './header'
import { PropertyCard } from './property-card'
import { SectionHeading } from './section-heading'
import { EnquirySection } from './enquiry-section'
import { CookieBanner } from './cookie-banner'
import { ScrollToTop } from './scroll-to-top'
import { motion, useScroll, useTransform } from 'framer-motion'
import { useInView } from 'react-intersection-observer'
import { useRef } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import type { Locale } from '@/lib/i18n'
import { t, getLocalePath } from '@/lib/i18n'

interface PropertyData {
  name: string
  slug: string
  municipality: string
  location: string
  imageUrl: string
  price?: string | null
  bedrooms?: number | null
  bathrooms?: number | null
  builtArea?: number | null
}

export function PropertiesClient({ properties, locale }: { properties: PropertyData[]; locale: Locale }) {
  const safeProperties = properties ?? []
  const heroRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  })
  const heroScale = useTransform(heroScroll, [0, 1], [1, 1.12])
  const heroOpacity = useTransform(heroScroll, [0, 0.8, 1], [1, 0.6, 0])
  const heroY = useTransform(heroScroll, [0, 1], ['0%', '25%'])

  // First property as immersive hero
  const featuredProperty = safeProperties[0]
  const restProperties = safeProperties.slice(1)
  // Keep the 2-col grid rows complete: a leftover odd card goes full-width.
  const oddTail = restProperties.length % 2 === 1 ? restProperties[restProperties.length - 1] : null
  const gridProperties = oddTail ? restProperties.slice(0, -1) : restProperties

  return (
    <main className="bg-alabaster">
      <Header locale={locale} />

      {/* Immersive hero using first property */}
      {featuredProperty && (
        <section ref={heroRef} className="relative h-[85vh] md:h-screen overflow-hidden">
          <motion.div style={{ scale: heroScale, y: heroY }} className="absolute inset-0">
            <Image
              src={featuredProperty.imageUrl}
              alt={featuredProperty.name ?? 'Properties'}
              fill
              className="object-cover"
              sizes="100vw"
              priority
            />
          </motion.div>
          <div className="absolute inset-0 bg-gradient-to-b from-ink/55 via-ink/30 to-ink/85" />
          <motion.div
            style={{ opacity: heroOpacity }}
            className="absolute inset-0 flex flex-col justify-end pb-20 md:pb-28 px-8 md:px-14"
          >
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.8, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
            >
              <h1 className="font-heading text-white text-[28px] md:text-[48px] lg:text-[56px] tracking-[0.35em] uppercase">
                {t('properties.title', locale)}
              </h1>
              <div className="w-16 h-[1px] bg-white/30 mt-6 md:mt-8" />
            </motion.div>
            {/* Featured property name */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.5, delay: 0.8, ease: [0.22, 1, 0.36, 1] }}
              className="mt-10 md:mt-14"
            >
              <p className="font-body text-white/75 text-[10px] md:text-[12px] tracking-[0.3em] uppercase">
                {featuredProperty.municipality} · {featuredProperty.location}
              </p>
              <p className="font-heading text-white/80 text-[16px] md:text-[22px] tracking-[0.2em] uppercase mt-2">
                {featuredProperty.name}
              </p>
              <span className="inline-block font-body text-white/60 text-[10px] md:text-[11px] tracking-[0.28em] uppercase mt-5 border-b border-white/30 pb-1">
                {t('ui.viewProperty', locale)}
              </span>
            </motion.div>
          </motion.div>
          {/* Make the entire featured hero open the property detail */}
          <Link
            href={getLocalePath(`/properties/${featuredProperty.slug}`, locale)}
            aria-label={featuredProperty.name}
            className="absolute inset-0 z-20"
          />
        </section>
      )}

      {/* Editorial intro */}
      <section className="py-24 md:py-36 px-6 md:px-10">
        <div className="mx-auto max-w-[1400px]">
          <IntroBlock locale={locale} />
        </div>
      </section>

      {/* Properties grid — uniform editorial layout */}
      <section className="pb-24 md:pb-40 px-6 md:px-10">
        <div className="mx-auto max-w-[1400px]">
          <SectionHeading
            index="01"
            title={t('properties.title', locale)}
            kicker={t('ui.selected', locale)}
          />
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
                  price={p?.price ?? null}
                  bedrooms={p?.bedrooms ?? null}
                  bathrooms={p?.bathrooms ?? null}
                  builtArea={p?.builtArea ?? null}
                  index={i + 1}
                  locale={locale}
                />
              ))}
            </div>
          )}

          {oddTail && (
            <div className="mt-16 md:mt-24">
              <PropertyCard
                name={oddTail.name ?? ''}
                slug={oddTail.slug ?? ''}
                municipality={oddTail.municipality ?? ''}
                location={oddTail.location ?? ''}
                imageUrl={oddTail.imageUrl ?? ''}
                price={oddTail.price ?? null}
                bedrooms={oddTail.bedrooms ?? null}
                bathrooms={oddTail.bathrooms ?? null}
                builtArea={oddTail.builtArea ?? null}
                index={gridProperties.length + 1}
                locale={locale}
                featured
              />
            </div>
          )}
        </div>
      </section>

      <EnquirySection locale={locale} />
      <CookieBanner locale={locale} />
      <ScrollToTop />
    </main>
  )
}

function IntroBlock({ locale }: { locale: Locale }) {
  const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.3 })
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 30 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 1.5, ease: [0.22, 1, 0.36, 1] }}
      className="flex flex-col md:flex-row items-start gap-10 md:gap-20"
    >
      <div className="w-16 h-[1px] bg-silver/40 mt-4 flex-shrink-0 hidden md:block" />
      <p className="font-body text-taupe/60 text-[13px] md:text-[15px] tracking-wide leading-relaxed max-w-xl">
        {t('editorial.note', locale)}
      </p>
    </motion.div>
  )
}

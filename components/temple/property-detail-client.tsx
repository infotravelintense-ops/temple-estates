'use client'

import { Header } from './header'
import { EnquirySection } from './enquiry-section'
import { CookieBanner } from './cookie-banner'
import { ScrollToTop } from './scroll-to-top'
import Image from 'next/image'
import Link from 'next/link'
import { motion, useScroll, useTransform } from 'framer-motion'
import { useInView } from 'react-intersection-observer'
import { useState, useEffect, useCallback, useRef } from 'react'
import type { Locale } from '@/lib/i18n'
import { t, getLocalePath } from '@/lib/i18n'

interface PropertyImage {
  id: string
  url: string
  alt: string
  isPrimary: boolean
}

interface FloorPlan {
  id: string
  url: string
  label: string
}

interface PropertyData {
  id: string
  name: string
  slug: string
  municipality: string
  location: string
  price: string | null
  bedrooms: number | null
  bathrooms: number | null
  builtArea: number | null
  plotSize: number | null
  description: string | null
  descriptionEs: string | null
  features: string | null
  featuresEs: string | null
  videoUrl: string | null
  images: PropertyImage[]
  floorPlans: FloorPlan[]
}

interface NavProperty {
  slug: string
  name: string
}

export function PropertyDetailClient({
  property,
  locale,
  prevProperty,
  nextProperty,
}: {
  property: PropertyData
  locale: Locale
  prevProperty?: NavProperty | null
  nextProperty?: NavProperty | null
}) {
  const { ref: editorialRef, inView: editorialInView } = useInView({ triggerOnce: true, threshold: 0.1 })
  const { ref: infoRef, inView: infoInView } = useInView({ triggerOnce: true, threshold: 0.1 })
  const { ref: galleryRef, inView: galleryInView } = useInView({ triggerOnce: true, threshold: 0.03 })
  const { ref: descRef, inView: descInView } = useInView({ triggerOnce: true, threshold: 0.15 })
  const { ref: ctaRef, inView: ctaInView } = useInView({ triggerOnce: true, threshold: 0.2 })
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const [lightboxIdx, setLightboxIdx] = useState(0)
  const heroRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress: heroScroll } = useScroll({ target: heroRef, offset: ['start start', 'end start'] })
  const heroScale = useTransform(heroScroll, [0, 1], [1, 1.08])
  const heroOpacity = useTransform(heroScroll, [0, 0.8], [1, 0])

  const p = property ?? ({} as PropertyData)
  const images = p?.images ?? []
  const primaryImage = images.find((img: PropertyImage) => img?.isPrimary) ?? images?.[0]
  const desc = locale === 'es' ? (p?.descriptionEs ?? p?.description) : p?.description
  const featuresRaw = locale === 'es' ? (p?.featuresEs ?? p?.features) : (p?.features ?? p?.featuresEs)
  const featuresList = featuresRaw?.split?.(',')?.map?.((f: string) => f?.trim?.())?.filter?.(Boolean) ?? []
  const floorPlans = p?.floorPlans ?? []
  const basePath = locale === 'es' ? '/es/properties' : '/properties'

  const hasSpecs = p?.bedrooms != null || p?.bathrooms != null || p?.builtArea != null || p?.plotSize != null
  const hasContent = !!desc || featuresList.length > 0 || !!p?.price

  // Only use this property's own video, if the admin uploaded one. No generic/stock fallback.
  const videoSrc = p?.videoUrl ?? null

  const openLightbox = (idx: number) => {
    setLightboxIdx(idx)
    setLightboxOpen(true)
  }
  const closeLightbox = () => setLightboxOpen(false)
  const nextImage = useCallback(() => {
    setLightboxIdx((prev) => (prev + 1) % (images?.length ?? 1))
  }, [images?.length])
  const prevImageFn = useCallback(() => {
    setLightboxIdx((prev) => (prev - 1 + (images?.length ?? 1)) % (images?.length ?? 1))
  }, [images?.length])

  useEffect(() => {
    if (!lightboxOpen) return
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeLightbox()
      if (e.key === 'ArrowRight') nextImage()
      if (e.key === 'ArrowLeft') prevImageFn()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [lightboxOpen, nextImage, prevImageFn])

  return (
    <main className="bg-alabaster">
      <Header locale={locale} />

      {/* === HERO: Full-screen immersive === */}
      <section ref={heroRef} className="relative h-[85vh] md:h-screen overflow-hidden">
        <motion.div style={{ scale: heroScale }} className="absolute inset-0">
          {primaryImage && (
            <Image
              src={primaryImage.url}
              alt={primaryImage.alt ?? p?.name ?? 'Property'}
              fill
              className="object-cover"
              sizes="100vw"
              priority
            />
          )}
        </motion.div>
        <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/30 to-ink/40" />
        <motion.div
          style={{ opacity: heroOpacity }}
          className="absolute inset-0 flex flex-col justify-end pb-16 md:pb-24 px-8 md:px-14 z-10"
        >
          {/* Back link */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.5 }}
            className="absolute top-28 md:top-36 left-8 md:left-14"
          >
            <Link
              href={getLocalePath('/properties', locale)}
              className="font-body text-white text-[10px] md:text-[11px] tracking-[0.25em] uppercase hover:text-white/80 transition-colors duration-500 bg-black/30 px-3 py-1.5 backdrop-blur-sm"
            >
              ← {t('property.back', locale)}
            </Link>
          </motion.div>

          {/* Property name */}
          <motion.h1
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 2, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="font-heading text-white text-[28px] md:text-[48px] lg:text-[60px] tracking-[0.3em] uppercase leading-tight max-w-4xl drop-shadow-lg"
            style={{ textShadow: '0 2px 20px rgba(0,0,0,0.5)' }}
          >
            {p?.name}
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.2, delay: 1.5 }}
            className="font-body text-white/80 text-[12px] md:text-[14px] tracking-[0.4em] uppercase mt-4 md:mt-6"
          >
            {p?.municipality} · {p?.location}
          </motion.p>
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 1.5, delay: 2 }}
            className="w-20 h-[1px] bg-white/30 mt-6 origin-left"
          />

          {/* Scroll prompt */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 3, duration: 1 }}
            className="absolute bottom-8 right-8 md:right-14 flex flex-col items-center gap-2 drop-shadow-lg"
          >
            <motion.div
              animate={{ y: [0, 6, 0] }}
              transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
              className="w-[1px] h-8 bg-white/25"
            />
          </motion.div>
        </motion.div>
      </section>

      {/* === HORIZONTAL IMAGE STRIP (scrollable thumbnails) === */}
      {images.length > 1 && (
        <section className="py-6 md:py-10 overflow-hidden">
          <div className="flex gap-3 md:gap-4 px-6 md:px-10 overflow-x-auto scrollbar-none">
            {images.map((img: PropertyImage, i: number) => (
              <motion.div
                key={img?.id ?? i}
                initial={{ opacity: 0, x: 40 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8, delay: Math.min(i * 0.06, 0.5) }}
                className="relative flex-shrink-0 w-[280px] md:w-[360px] lg:w-[440px] aspect-[3/2] overflow-hidden bg-silver/10 cursor-pointer group"
                onClick={() => openLightbox(i)}
              >
                <Image
                  src={img?.url ?? ''}
                  alt={img?.alt ?? p?.name ?? 'Property image'}
                  fill
                  className="object-cover group-hover:scale-[1.03] transition-transform duration-[2s]"
                  sizes="440px"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-ink/0 group-hover:bg-ink/10 transition-colors duration-500" />
              </motion.div>
            ))}
          </div>
        </section>
      )}

      {/* === EDITORIAL LOCATION SECTION — Always visible === */}
      <section ref={editorialRef} className="py-24 md:py-36 px-6 md:px-10">
        <div className="mx-auto max-w-[1400px]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 lg:gap-24">
            {/* Left: Location info */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={editorialInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 1.5, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-5"
            >
              <p className="font-body text-taupe/40 text-[10px] tracking-[0.3em] uppercase mb-6">
                {t('property.location.label', locale)}
              </p>
              <h2 className="font-heading text-ink text-[24px] md:text-[36px] lg:text-[42px] tracking-[0.2em] uppercase leading-tight">
                {p?.name}
              </h2>
              <div className="flex items-center gap-4 mt-6">
                <div className="w-12 h-[1px] bg-silver/40" />
                <p className="font-body text-taupe/60 text-[12px] md:text-[14px] tracking-[0.2em] uppercase">
                  {p?.municipality} · {p?.location}
                </p>
              </div>

              {/* Price if available */}
              {p?.price && (
                <div className="mt-14">
                  <p className="font-body text-taupe/40 text-[10px] tracking-[0.2em] uppercase mb-3">Price</p>
                  <p className="font-heading text-ink text-[24px] md:text-[32px] tracking-[0.1em]">
                    {p.price}
                  </p>
                </div>
              )}
            </motion.div>

            {/* Right: Editorial text + CTA */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={editorialInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 1.5, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6 lg:col-start-7 flex flex-col justify-center"
            >
              <div className="w-12 h-[1px] bg-silver/30 mb-10" />

              {/* Description if available */}
              {desc ? (
                <p className="font-body text-ink text-[17px] md:text-[20px] leading-[1.85] whitespace-pre-line mb-12">
                  {desc}
                </p>
              ) : (
                <p className="font-body text-ink/70 text-[17px] md:text-[20px] leading-[1.85] italic mb-12">
                  {t('property.editorial', locale)}
                </p>
              )}

              {/* Features list */}
              {featuresList.length > 0 && (
                <div className="mb-12">
                  <h3 className="font-heading text-ink text-[12px] tracking-[0.25em] uppercase mb-6">
                    {t('property.features', locale)}
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {featuresList.map((f: string, i: number) => (
                      <p key={i} className="font-body text-ink/60 text-[13px] md:text-[14px] leading-relaxed flex items-center gap-3">
                        <span className="w-1.5 h-1.5 bg-taupe/30 flex-shrink-0" />
                        {f}
                      </p>
                    ))}
                  </div>
                </div>
              )}

              {/* CTA button */}
              <a
                href="#enquiries"
                className="self-start font-body text-[11px] tracking-[0.25em] text-ink/60 hover:text-ink border border-silver/30 hover:border-ink/30 px-10 py-4 transition-all duration-500 uppercase"
              >
                {t('property.cta', locale)}
              </a>
            </motion.div>
          </div>
        </div>
      </section>

      {/* === SPECS BAR: Large numbers (only when data exists) === */}
      {hasSpecs && (
        <section ref={infoRef} className="py-16 md:py-24 px-6 md:px-10 border-y border-silver/15">
          <div className="mx-auto max-w-[1400px]">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={infoInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
              className="grid grid-cols-2 md:grid-cols-4 gap-10 md:gap-16"
            >
              {p?.bedrooms != null && (
                <div className="text-center md:text-left">
                  <p className="font-heading text-ink text-[36px] md:text-[48px] lg:text-[56px] leading-none">
                    {p.bedrooms}
                  </p>
                  <p className="font-body text-taupe/50 text-[10px] md:text-[11px] tracking-[0.2em] uppercase mt-3">
                    {t('property.bedrooms', locale)}
                  </p>
                </div>
              )}
              {p?.bathrooms != null && (
                <div className="text-center md:text-left">
                  <p className="font-heading text-ink text-[36px] md:text-[48px] lg:text-[56px] leading-none">
                    {p.bathrooms}
                  </p>
                  <p className="font-body text-taupe/50 text-[10px] md:text-[11px] tracking-[0.2em] uppercase mt-3">
                    {t('property.bathrooms', locale)}
                  </p>
                </div>
              )}
              {p?.builtArea != null && (
                <div className="text-center md:text-left">
                  <p className="font-heading text-ink text-[36px] md:text-[48px] lg:text-[56px] leading-none">
                    {p.builtArea}<span className="text-[20px] md:text-[24px] text-taupe/40"> m²</span>
                  </p>
                  <p className="font-body text-taupe/50 text-[10px] md:text-[11px] tracking-[0.2em] uppercase mt-3">
                    {t('property.builtArea', locale)}
                  </p>
                </div>
              )}
              {p?.plotSize != null && (
                <div className="text-center md:text-left">
                  <p className="font-heading text-ink text-[36px] md:text-[48px] lg:text-[56px] leading-none">
                    {p.plotSize}<span className="text-[20px] md:text-[24px] text-taupe/40"> m²</span>
                  </p>
                  <p className="font-body text-taupe/50 text-[10px] md:text-[11px] tracking-[0.2em] uppercase mt-3">
                    {t('property.plotSize', locale)}
                  </p>
                </div>
              )}
            </motion.div>
          </div>
        </section>
      )}

      {/* === VIDEO BREAK — only this property's own video === */}
      {videoSrc && (
        <section className="py-4 md:py-8 overflow-hidden">
          <div className="relative w-full aspect-[21/9] overflow-hidden bg-ink">
            <video
              autoPlay
              muted
              loop
              playsInline
              className="absolute inset-0 w-full h-full object-cover"
            >
              <source src={videoSrc} type="video/mp4" />
            </video>
          </div>
        </section>
      )}

      {/* === EDITORIAL GALLERY: Alternating full-width / duo === */}
      {images.length > 1 && (
        <section ref={galleryRef} className="py-20 md:py-32 px-6 md:px-10">
          <div className="mx-auto max-w-[1400px]">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={galleryInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
              className="mb-14 md:mb-20"
            >
              <h3 className="font-heading text-ink text-[14px] md:text-[16px] tracking-[0.3em] uppercase">
                {t('property.gallery.label', locale)}
              </h3>
              <div className="w-10 h-[1px] bg-silver/30 mt-5" />
            </motion.div>

            <div className="space-y-4 md:space-y-6">
              {images.map((img: PropertyImage, i: number) => {
                const isFullWidth = i % 3 === 0
                const isFirstOfPair = i % 3 === 1
                if (!isFullWidth && !isFirstOfPair) return null

                if (isFullWidth) {
                  return (
                    <motion.div
                      key={img?.id ?? i}
                      initial={{ opacity: 0, y: 40 }}
                      animate={galleryInView ? { opacity: 1, y: 0 } : {}}
                      transition={{ duration: 1, delay: Math.min(i * 0.05, 0.4) }}
                      className="relative aspect-[21/9] overflow-hidden bg-silver/10 cursor-pointer group"
                      onClick={() => openLightbox(i)}
                    >
                      <Image
                        src={img?.url ?? ''}
                        alt={img?.alt ?? p?.name ?? 'Property image'}
                        fill
                        className="object-cover group-hover:scale-[1.02] transition-transform duration-[2s]"
                        sizes="100vw"
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-ink/0 group-hover:bg-ink/5 transition-colors duration-700" />
                    </motion.div>
                  )
                }

                const nextImg = images[i + 1]
                return (
                  <div key={img?.id ?? i} className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                    <motion.div
                      initial={{ opacity: 0, y: 40 }}
                      animate={galleryInView ? { opacity: 1, y: 0 } : {}}
                      transition={{ duration: 1, delay: Math.min(i * 0.05, 0.4) }}
                      className="relative aspect-[4/3] overflow-hidden bg-silver/10 cursor-pointer group"
                      onClick={() => openLightbox(i)}
                    >
                      <Image
                        src={img?.url ?? ''}
                        alt={img?.alt ?? p?.name ?? 'Property image'}
                        fill
                        className="object-cover group-hover:scale-[1.02] transition-transform duration-[2s]"
                        sizes="50vw"
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-ink/0 group-hover:bg-ink/5 transition-colors duration-700" />
                    </motion.div>
                    {nextImg && (
                      <motion.div
                        initial={{ opacity: 0, y: 40 }}
                        animate={galleryInView ? { opacity: 1, y: 0 } : {}}
                        transition={{ duration: 1, delay: Math.min((i + 1) * 0.05, 0.4) }}
                        className="relative aspect-[4/3] overflow-hidden bg-silver/10 cursor-pointer group"
                        onClick={() => openLightbox(i + 1)}
                      >
                        <Image
                          src={nextImg?.url ?? ''}
                          alt={nextImg?.alt ?? p?.name ?? 'Property image'}
                          fill
                          className="object-cover group-hover:scale-[1.02] transition-transform duration-[2s]"
                          sizes="50vw"
                          loading="lazy"
                        />
                        <div className="absolute inset-0 bg-ink/0 group-hover:bg-ink/5 transition-colors duration-700" />
                      </motion.div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        </section>
      )}

      {/* === FLOOR PLANS === */}
      {floorPlans.length > 0 && (
        <section className="py-20 md:py-28 px-6 md:px-10">
          <div className="mx-auto max-w-[1400px]">
            <h3 className="font-heading text-ink text-[13px] tracking-[0.25em] uppercase mb-14">
              {t('property.floorPlans', locale)}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {floorPlans.map((fp: FloorPlan) => (
                <div key={fp?.id} className="relative aspect-[4/3] bg-silver/10">
                  <Image
                    src={fp?.url ?? ''}
                    alt={fp?.label ?? 'Floor plan'}
                    fill
                    className="object-contain p-6"
                    sizes="(max-width: 768px) 100vw, 50vw"
                    loading="lazy"
                  />
                  {fp?.label && (
                    <p className="absolute bottom-4 left-6 font-body text-ink/50 text-[11px] tracking-wide">{fp.label}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* === SECOND EDITORIAL CTA === */}
      <section ref={ctaRef} className="py-24 md:py-36 px-6 md:px-10">
        <div className="mx-auto max-w-[1400px]">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={ctaInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 1.5, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col md:flex-row items-start md:items-center justify-between gap-10 border-t border-silver/15 pt-16 md:pt-20"
          >
            <div>
              <h3 className="font-heading text-ink text-[18px] md:text-[24px] tracking-[0.2em] uppercase">
                {p?.name}
              </h3>
              <p className="font-body text-taupe/50 text-[12px] tracking-[0.2em] uppercase mt-3">
                {p?.municipality} · {p?.location}
              </p>
            </div>
            <a
              href="#enquiries"
              className="font-body text-[11px] tracking-[0.25em] text-ink/60 hover:text-ink border border-silver/30 hover:border-ink/30 px-12 py-5 transition-all duration-500 uppercase flex-shrink-0"
            >
              {t('property.cta', locale)}
            </a>
          </motion.div>
        </div>
      </section>

      {/* === PREV/NEXT — cinematic nav === */}
      {(prevProperty || nextProperty) && (
        <section className="border-t border-silver/15">
          <div className="grid grid-cols-2">
            {prevProperty ? (
              <Link
                href={`${basePath}/${prevProperty.slug}`}
                className="group flex flex-col items-start gap-2 py-14 md:py-20 px-6 md:px-10 border-r border-silver/15 hover:bg-silver/5 transition-colors duration-500"
              >
                <span className="font-body text-taupe/40 text-[10px] tracking-[0.2em] uppercase">
                  ← {t('property.prev', locale)}
                </span>
                <span className="font-heading text-ink text-[13px] md:text-[16px] tracking-[0.15em] uppercase group-hover:text-taupe transition-colors duration-500">
                  {prevProperty.name}
                </span>
              </Link>
            ) : (
              <div className="border-r border-silver/15" />
            )}
            {nextProperty ? (
              <Link
                href={`${basePath}/${nextProperty.slug}`}
                className="group flex flex-col items-end gap-2 py-14 md:py-20 px-6 md:px-10 hover:bg-silver/5 transition-colors duration-500"
              >
                <span className="font-body text-taupe/40 text-[10px] tracking-[0.2em] uppercase">
                  {t('property.next', locale)} →
                </span>
                <span className="font-heading text-ink text-[13px] md:text-[16px] tracking-[0.15em] uppercase group-hover:text-taupe transition-colors duration-500">
                  {nextProperty.name}
                </span>
              </Link>
            ) : (
              <div />
            )}
          </div>
        </section>
      )}

      {/* === LIGHTBOX === */}
      {lightboxOpen && images.length > 0 && (
        <div className="fixed inset-0 z-[70] bg-ink/95 flex items-center justify-center" onClick={closeLightbox}>
          <button
            onClick={(e) => { e.stopPropagation(); closeLightbox() }}
            className="absolute top-6 right-6 text-white/50 hover:text-white text-3xl z-10 w-10 h-10 flex items-center justify-center"
            aria-label="Close"
          >
            ×
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); prevImageFn() }}
            className="absolute left-4 md:left-10 top-1/2 -translate-y-1/2 text-white/30 hover:text-white text-4xl z-10"
            aria-label="Previous"
          >
            ‹
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); nextImage() }}
            className="absolute right-4 md:right-10 top-1/2 -translate-y-1/2 text-white/30 hover:text-white text-4xl z-10"
            aria-label="Next"
          >
            ›
          </button>
          <div className="relative w-[90vw] h-[80vh]" onClick={(e) => e.stopPropagation()}>
            <Image
              src={images[lightboxIdx]?.url ?? ''}
              alt={images[lightboxIdx]?.alt ?? 'Property image'}
              fill
              className="object-contain"
              sizes="90vw"
            />
          </div>
          <p className="absolute bottom-8 left-1/2 -translate-x-1/2 text-white/30 font-body text-[11px] tracking-[0.15em]">
            {lightboxIdx + 1} / {images.length}
          </p>
        </div>
      )}

      <EnquirySection locale={locale} propertySlug={p?.slug} propertyName={p?.name} />
      <CookieBanner locale={locale} />
      <ScrollToTop />
    </main>
  )
}

'use client'

import Image from 'next/image'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { useInView } from 'react-intersection-observer'
import type { Locale } from '@/lib/i18n'
import { getLocalePath } from '@/lib/i18n'

interface PropertyCardProps {
  name: string
  slug: string
  municipality: string
  location: string
  imageUrl: string
  index: number
  locale: Locale
  featured?: boolean
  price?: string | null
  bedrooms?: number | null
  bathrooms?: number | null
  builtArea?: number | null
}

export function PropertyCard({ name, slug, municipality, location, imageUrl, index, locale, featured = false, price = null, bedrooms = null, bathrooms = null, builtArea = null }: PropertyCardProps) {
  const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.08 })

  const lbl = locale === 'es'
    ? { bed: 'hab.', bath: 'baños', area: 'm²' }
    : { bed: 'bd', bath: 'ba', area: 'm²' }
  const specs = [
    bedrooms != null ? `${bedrooms} ${lbl.bed}` : null,
    bathrooms != null ? `${bathrooms} ${lbl.bath}` : null,
    builtArea != null ? `${builtArea} ${lbl.area}` : null,
  ].filter(Boolean).join('  ·  ')

  if (featured) {
    return (
      <motion.div
        ref={ref}
        initial={{ opacity: 0, y: 60 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 1.5, ease: [0.22, 1, 0.36, 1] }}
      >
        <Link href={getLocalePath(`/properties/${slug}`, locale)} className="group block">
          <div className="relative aspect-[2.4/1] md:aspect-[2.8/1] overflow-hidden bg-silver/10">
            <Image
              src={imageUrl}
              alt={name ?? 'Property'}
              fill
              className="object-cover transition-transform duration-[3s] ease-out group-hover:scale-[1.03]"
              sizes="100vw"
              priority
            />
            {/* Cinematic gradient overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/10 to-transparent opacity-70 group-hover:opacity-90 transition-opacity duration-700" />
            {/* Text on image */}
            <div className="absolute bottom-8 md:bottom-12 left-8 md:left-12 right-8 z-10 flex items-end gap-5 md:gap-7">

              <div>
                <h3 className="font-heading text-white text-[22px] md:text-[30px] lg:text-[36px] tracking-[0.28em] uppercase" style={{ textShadow: '0 2px 20px rgba(24,38,49,0.4)' }}>
                  {name}
                </h3>
                <p className="font-body text-white/65 text-[11px] md:text-[13px] tracking-[0.24em] mt-3 uppercase">
                  {municipality} · {location}
                </p>
                {(price || specs) && (
                  <div className="mt-4 flex flex-wrap items-baseline gap-x-6 gap-y-1">
                    {price && (
                      <span className="font-heading text-white text-[15px] md:text-[20px] tracking-[0.12em]" style={{ textShadow: '0 2px 20px rgba(24,38,49,0.5)' }}>
                        {price}
                      </span>
                    )}
                    {specs && (
                      <span className="font-body text-white/70 text-[10px] md:text-[12px] tracking-[0.18em] uppercase">
                        {specs}
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </Link>
      </motion.div>
    )
  }

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 50 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 1.2, delay: Math.min(index * 0.1, 0.4), ease: [0.22, 1, 0.36, 1] }}
    >
      <Link href={getLocalePath(`/properties/${slug}`, locale)} className="group block">
        <div className="relative aspect-[4/3] overflow-hidden bg-silver/10">
          <Image
            src={imageUrl}
            alt={name ?? 'Property'}
            fill
            className="object-cover transition-transform duration-[2.5s] ease-out group-hover:scale-[1.05]"
            sizes="(max-width: 768px) 100vw, 50vw"
          />
          {/* Subtle darkening on hover for depth */}
          <div className="absolute inset-0 bg-ink/0 group-hover:bg-ink/10 transition-colors duration-700" />
        </div>
        <div className="mt-6 md:mt-7 flex items-baseline gap-4 md:gap-5">

          <div className="flex-1">
            <h3 className="font-heading text-ink text-[15px] md:text-[18px] tracking-[0.24em] uppercase group-hover:text-taupe transition-colors duration-500">
              {name}
            </h3>
            <p className="font-body text-taupe/55 text-[10px] md:text-[11px] tracking-[0.22em] uppercase mt-2.5">
              {municipality} · {location}
            </p>
            {(price || specs) && (
              <div className="mt-3 flex flex-wrap items-baseline gap-x-5 gap-y-1">
                {price && (
                  <span className="font-heading text-ink text-[14px] md:text-[17px] tracking-[0.1em]">
                    {price}
                  </span>
                )}
                {specs && (
                  <span className="font-body text-taupe/60 text-[10px] md:text-[11px] tracking-[0.16em] uppercase">
                    {specs}
                  </span>
                )}
              </div>
            )}
            <div className="w-8 group-hover:w-16 h-[1px] bg-taupe/30 mt-4 transition-all duration-700" />
          </div>
        </div>
      </Link>
    </motion.div>
  )
}

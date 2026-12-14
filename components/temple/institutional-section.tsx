'use client'

import { motion, useScroll, useTransform } from 'framer-motion'
import { useInView } from 'react-intersection-observer'
import { useRef } from 'react'
import Image from 'next/image'
import type { Locale } from '@/lib/i18n'
import { t } from '@/lib/i18n'
import { SectionHeading } from './section-heading'

export function InstitutionalSection({ locale, cmsTexts }: { locale: Locale; cmsTexts?: Record<string, string> }) {
  const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.15 })
  const sectionRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  })
  const imgY = useTransform(scrollYProgress, [0, 1], ['0%', '-8%'])

  return (
    <section ref={sectionRef} id="temple-estates" className="py-24 md:py-36 px-6 md:px-10">
      <div ref={ref} className="mx-auto max-w-[1400px]">
        <SectionHeading index="02" title={t('nav.temple', locale)} />

        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 md:gap-16 items-start">
          {/* Text column */}
          <div className="md:col-span-5 flex flex-col gap-10 md:gap-12">
            <motion.p
              initial={{ opacity: 0, y: 25 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 1.2, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="prose-institutional font-body text-ink text-[20px] md:text-[25px] leading-[1.7] md:leading-[1.65] tracking-[0.005em]"
            >
              {cmsTexts?.['temple.p1'] || t('temple.p1', locale)}
            </motion.p>
            <motion.p
              initial={{ opacity: 0, y: 25 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 1.2, delay: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="prose-institutional font-body text-ink text-[17px] md:text-[20px] leading-[1.8] md:leading-[1.85]"
            >
              {cmsTexts?.['temple.p2'] || t('temple.p2', locale)}
            </motion.p>
          </div>

          {/* Image column - editorial counterpoint */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 1.5, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="md:col-span-6 md:col-start-7 relative aspect-[3/4] overflow-hidden hidden md:block"
          >
            <motion.div
              style={{ y: imgY }}
              className="absolute inset-[-10%] w-[120%] h-[120%]"
            >
              <Image
                src="/assets/transitions/01_SALON_MEDITERRANEO_INTERIOR_TRANSITION.png"
                alt="Mediterranean interior — Temple Estates"
                fill
                className="object-cover"
                sizes="50vw"
                loading="lazy"
              />
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}

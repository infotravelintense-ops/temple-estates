'use client'

import Image from 'next/image'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { useInView } from 'react-intersection-observer'
import type { Locale } from '@/lib/i18n'
import { t, getLocalePath } from '@/lib/i18n'
import { SectionHeading } from './section-heading'

interface TeamMember {
  id: string
  name: string
  role: string
  photoUrl: string
}

export function BehindPreview({ locale, members, cmsTexts }: { locale: Locale; members: TeamMember[]; cmsTexts?: Record<string, string> }) {
  const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.1 })
  const safeMembers = members ?? []
  const preview = safeMembers.slice(0, 4)

  return (
    <section ref={ref} className="py-24 md:py-36 px-6 md:px-10">
      <div className="mx-auto max-w-[1400px]">
        <SectionHeading
          index="03"
          title={t('nav.behind', locale)}
          href={getLocalePath('/behind-temple', locale)}
          viewAllLabel={t('ui.viewAll', locale)}
        />

        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 md:gap-16 items-start">
          {/* Left: editorial text */}
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 1.2, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="md:col-span-5 flex flex-col gap-8"
          >
            <div className="line-separator" />
            <p className="font-body text-ink text-[17px] md:text-[20px] leading-[1.8]">
              {cmsTexts?.['behind.p1'] || t('behind.p1', locale)}
            </p>
            <p className="font-heading text-ink text-[20px] md:text-[28px] leading-[1.5] tracking-[0.02em]">
              {cmsTexts?.['behind.p2'] || t('behind.p2', locale)}
            </p>
          </motion.div>

          {/* Right: 4 portraits — editorial staggered */}
          <div className="md:col-span-6 md:col-start-7">
            <div className="grid grid-cols-2 gap-5 md:gap-6">
              {preview.map((member: TeamMember, i: number) => (
                <motion.div
                  key={member?.id ?? i}
                  initial={{ opacity: 0, y: 25 }}
                  animate={inView ? { opacity: 1, y: 0 } : {}}
                  transition={{ duration: 0.8, delay: 0.3 + i * 0.08, ease: [0.22, 1, 0.36, 1] }}
                  className={i % 2 === 1 ? 'md:mt-10' : ''}
                >
                  <Link href={getLocalePath('/behind-temple', locale)} className="group block">
                    <div className="relative aspect-[3/4] overflow-hidden bg-silver/10">
                      <Image
                        src={member?.photoUrl ?? ''}
                        alt={member?.name ?? 'Team member'}
                        fill
                        className="object-cover object-top grayscale group-hover:grayscale-[0.3] transition-all duration-700"
                        sizes="(max-width: 768px) 50vw, 20vw"
                        loading="lazy"
                      />
                    </div>
                    <p className="font-heading text-ink text-[10px] md:text-[11px] tracking-[0.15em] mt-3 uppercase">
                      {member?.name}
                    </p>
                  </Link>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

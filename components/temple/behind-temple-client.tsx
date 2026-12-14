'use client'

import { Header } from './header'
import { EnquirySection } from './enquiry-section'
import { CookieBanner } from './cookie-banner'
import { TransitionImage } from './transition-image'
import { ScrollToTop } from './scroll-to-top'
import Image from 'next/image'
import { motion } from 'framer-motion'
import type { Locale } from '@/lib/i18n'
import { t } from '@/lib/i18n'

interface TeamMember {
  id: string
  name: string
  role: string
  email: string | null
  photoUrl: string
}

/* Spanish role translations — approved by César 26/10/2026 */
const roleEs: Record<string, string> = {
  'Founder & Director': 'Fundador y director',
  'Client Relations': 'Relaciones con clientes',
  'Acquisitions': 'Adquisiciones',
  'Client Services': 'Atención al cliente',
  'Legal Counsel': 'Asesoría jurídica',
  'Negotiations': 'Negociación',
  'Buyer Relations': 'Relaciones con compradores',
  'Property Strategy': 'Estrategia inmobiliaria',
}

function localRole(role: string, locale: Locale): string {
  if (locale === 'es') return roleEs[role] ?? role
  return role
}

export function BehindTempleClient({ members, locale }: { members: TeamMember[]; locale: Locale }) {
  const safeMembers = members ?? []

  /* Split into pairs for editorial staggered layout */
  const pairs: TeamMember[][] = []
  for (let i = 0; i < safeMembers.length; i += 2) {
    pairs.push(safeMembers.slice(i, i + 2))
  }

  return (
    <main className="bg-alabaster">
      <Header locale={locale} forceScrolledStyle />

      {/* Hero — editorial typographic opening */}
      <section className="pt-40 md:pt-52 pb-16 md:pb-24 px-6 md:px-10">
        <div className="mx-auto max-w-[1400px]">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.5, ease: [0.22, 1, 0.36, 1] }}
          >
            <h1 className="font-heading text-ink text-[28px] md:text-[48px] lg:text-[56px] tracking-[0.35em] uppercase">
              {locale === 'es' ? 'DETRÁS DE TEMPLE' : 'BEHIND TEMPLE'}
            </h1>
            <div className="w-16 h-[1px] bg-silver/40 mt-6 md:mt-8" />
          </motion.div>
        </div>
      </section>

      {/* Editorial intro text */}
      <section className="pb-16 md:pb-28 px-6 md:px-10">
        <div className="mx-auto max-w-[1400px]">
          <EditorialIntro locale={locale} />
        </div>
      </section>

      {/* Editorial team — staggered asymmetric pairs */}
      <section className="pb-24 md:pb-36 px-6 md:px-10">
        <div className="mx-auto max-w-[1400px]">
          {pairs.map((pair, pairIndex) => (
            <EditorialPair
              key={pairIndex}
              members={pair}
              pairIndex={pairIndex}
              locale={locale}
            />
          ))}
        </div>
      </section>

      {/* Transition image */}
      <TransitionImage
        src="/assets/transitions/04_POOLSCAPE_EXTERIOR_TRANSITION.png"
        alt="Poolscape"
      />

      <EnquirySection locale={locale} />
      <CookieBanner locale={locale} />
      <ScrollToTop />
    </main>
  )
}

/* ── Editorial Intro ─────────────────────────────────── */

function EditorialIntro({ locale }: { locale: Locale }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-12 md:gap-20">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 1.5, ease: [0.22, 1, 0.36, 1] }}
        className="md:col-span-5 flex flex-col gap-6"
      >
        <div className="line-separator" />
        <p className="font-body text-ink text-[17px] md:text-[20px] leading-[1.8] md:leading-[1.85]">
          {t('behind.p1', locale)}
        </p>
      </motion.div>
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 1.5, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
        className="md:col-span-5 md:col-start-8 flex items-end"
      >
        <p className="font-heading text-ink text-[20px] md:text-[28px] leading-[1.5] tracking-[0.02em]">
          {t('behind.p2', locale)}
        </p>
      </motion.div>
    </div>
  )
}

/* ── Editorial Pair — two members per row, asymmetric staggered ── */

function EditorialPair({
  members,
  pairIndex,
  locale,
}: {
  members: TeamMember[]
  pairIndex: number
  locale: Locale
}) {
  const isEven = pairIndex % 2 === 0
  const first = members[0]
  const second = members[1]

  return (
    <div
      className={`grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-6 ${
        pairIndex === 0 ? 'mt-0' : 'mt-16 md:mt-20'
      }`}
    >
      {/* First member */}
      {first && (
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 1.2, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className={`${
            isEven
              ? 'md:col-span-5 md:col-start-1'
              : 'md:col-span-5 md:col-start-2'
          }`}
        >
          <div className={`${isEven ? 'md:mt-0' : 'md:mt-8'}`}>
            <div className="relative aspect-[3/4] overflow-hidden bg-silver/10 group">
              <Image
                src={first.photoUrl}
                alt={first.name}
                fill
                className="object-cover object-top grayscale group-hover:grayscale-[0.3] transition-all duration-1000"
                sizes="(max-width: 768px) 100vw, 40vw"
                loading="lazy"
              />
            </div>
            <div className="mt-6 md:mt-8">
              <h3 className="font-heading text-ink text-[13px] md:text-[15px] tracking-[0.2em] uppercase">
                {first.name}
              </h3>
              <p className="font-body text-taupe/60 text-[11px] md:text-[12px] tracking-[0.08em] mt-2 uppercase">
                {localRole(first.role, locale)}
              </p>
              {first.email && (
                <a
                  href={locale === 'es' ? '/es/enquiries' : '/enquiries'}
                  className="font-body text-taupe/40 text-[10px] md:text-[11px] tracking-[0.04em] hover:text-ink transition-colors duration-500 mt-2 inline-block"
                >
                  <span suppressHydrationWarning>{first.email}</span>
                </a>
              )}
            </div>
          </div>
        </motion.div>
      )}

      {/* Second member — offset vertically for editorial rhythm */}
      {second && (
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 1.2, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className={`${
            isEven
              ? 'md:col-span-5 md:col-start-8'
              : 'md:col-span-5 md:col-start-8'
          }`}
        >
          <div className={`${isEven ? 'md:mt-12' : 'md:mt-0'}`}>
            <div className="relative aspect-[3/4] overflow-hidden bg-silver/10 group">
              <Image
                src={second.photoUrl}
                alt={second.name}
                fill
                className="object-cover object-top grayscale group-hover:grayscale-[0.3] transition-all duration-1000"
                sizes="(max-width: 768px) 100vw, 40vw"
                loading="lazy"
              />
            </div>
            <div className="mt-6 md:mt-8">
              <h3 className="font-heading text-ink text-[13px] md:text-[15px] tracking-[0.2em] uppercase">
                {second.name}
              </h3>
              <p className="font-body text-taupe/60 text-[11px] md:text-[12px] tracking-[0.08em] mt-2 uppercase">
                {localRole(second.role, locale)}
              </p>
              {second.email && (
                <a
                  href={locale === 'es' ? '/es/enquiries' : '/enquiries'}
                  className="font-body text-taupe/40 text-[10px] md:text-[11px] tracking-[0.04em] hover:text-ink transition-colors duration-500 mt-2 inline-block"
                >
                  <span suppressHydrationWarning>{second.email}</span>
                </a>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </div>
  )
}

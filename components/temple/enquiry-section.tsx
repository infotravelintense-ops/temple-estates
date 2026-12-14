'use client'

import { useState, useEffect, type FormEvent } from 'react'
import { motion } from 'framer-motion'
import { useInView } from 'react-intersection-observer'
import { ClientOnly } from '@/components/client-only'
import type { Locale } from '@/lib/i18n'
import { t } from '@/lib/i18n'
import { SectionHeading } from './section-heading'

export function EnquirySection({ locale, propertySlug, propertyName, agentName, agentId }: { locale: Locale; propertySlug?: string; propertyName?: string; agentName?: string; agentId?: string }) {
  const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.1 })
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState(false)
  const [year, setYear] = useState('')
  useEffect(() => { setYear(String(new Date().getFullYear())) }, [])

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setSending(true)
    setError(false)
    const formData = new FormData(e.currentTarget)
    try {
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.get('name'),
          email: formData.get('email'),
          telephone: formData.get('telephone'),
          message: formData.get('message'),
          propertySlug: propertySlug ?? null,
          propertyName: propertyName ?? null,
          agentId: agentId ?? null,
        }),
      })
      if (res.ok) {
        setSent(true)
      } else {
        setError(true)
      }
    } catch {
      setError(true)
    } finally {
      setSending(false)
    }
  }

  return (
    <section ref={ref} id="enquiries" className="py-24 md:py-36 px-6 md:px-10 bg-ink">
      <div className="mx-auto max-w-[1400px]">
        <SectionHeading index="04" title={t('nav.enquiries', locale)} dark />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-16 md:gap-24">
          {/* Contact info */}
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 1.2, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col gap-6"
          >
            <div className="line-separator bg-silver/20 mb-4" />
            <a
              href="#enquiry-form"
              onClick={(e) => { e.preventDefault(); document.getElementById('enquiry-form')?.scrollIntoView({ behavior: 'smooth' }) }}
              className="font-body text-alabaster/80 text-[16px] md:text-[18px] hover:text-alabaster transition-colors duration-300"
            >
              <span suppressHydrationWarning>info@temple-estates.com</span>
            </a>
            <a
              href="tel:+34688361211"
              className="font-body text-alabaster/80 text-[16px] md:text-[18px] hover:text-alabaster transition-colors duration-300"
            >
              <span suppressHydrationWarning>+34 688 361 211</span>
            </a>
            <a
              href="https://wa.me/34688361211"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-alabaster/40 hover:text-alabaster/70 transition-colors duration-300 mt-4"
            >
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5" aria-label="WhatsApp"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/><path d="M12 0C5.373 0 0 5.373 0 12c0 2.127.553 4.126 1.522 5.862L.062 23.537l5.782-1.515A11.94 11.94 0 0 0 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.818c-1.94 0-3.742-.573-5.256-1.558l-.377-.224-3.907 1.025 1.043-3.812-.247-.393A9.78 9.78 0 0 1 2.182 12 9.818 9.818 0 1 1 12 21.818z"/></svg>
            </a>
          </motion.div>

          {/* Form */}
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 1.2, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            {sent ? (
              <div className="flex flex-col gap-4">
                <div className="w-8 h-[1px] bg-alabaster/30" />
                <p className="font-body text-alabaster/80 text-[16px] leading-relaxed">
                  {t('form.success', locale)}
                </p>
              </div>
            ) : (
              <form id="enquiry-form" onSubmit={handleSubmit} className="flex flex-col gap-8">
                {agentName && (
                  <div className="flex flex-col gap-1">
                    <span className="font-body text-silver/50 text-[10px] tracking-[0.2em] uppercase">{locale === 'es' ? 'Consulta para' : 'Enquiry to'}</span>
                    <span className="font-heading text-alabaster text-[16px] tracking-wide">{agentName}</span>
                  </div>
                )}
                {propertyName && (
                  <div className="flex flex-col gap-1">
                    <span className="font-body text-silver/50 text-[10px] tracking-[0.2em] uppercase">{locale === 'es' ? 'Consulta sobre' : 'Enquiry about'}</span>
                    <span className="font-heading text-alabaster text-[16px] tracking-wide">{propertyName}</span>
                  </div>
                )}
                <input
                  name="name"
                  type="text"
                  required
                  placeholder={t('form.name', locale)}
                  className="bg-transparent border-b border-silver/15 text-alabaster font-body text-[15px] py-4 px-0 placeholder:text-silver/25 focus:outline-none focus:border-alabaster/40 transition-colors duration-500"
                />
                <input
                  name="email"
                  type="email"
                  required
                  placeholder={t('form.email', locale)}
                  className="bg-transparent border-b border-silver/15 text-alabaster font-body text-[15px] py-4 px-0 placeholder:text-silver/25 focus:outline-none focus:border-alabaster/40 transition-colors duration-500"
                />
                <input
                  name="telephone"
                  type="tel"
                  placeholder={t('form.telephone', locale)}
                  className="bg-transparent border-b border-silver/15 text-alabaster font-body text-[15px] py-4 px-0 placeholder:text-silver/25 focus:outline-none focus:border-alabaster/40 transition-colors duration-500"
                />
                <textarea
                  name="message"
                  required
                  rows={4}
                  placeholder={t('form.message', locale)}
                  className="bg-transparent border-b border-silver/15 text-alabaster font-body text-[15px] py-4 px-0 placeholder:text-silver/25 focus:outline-none focus:border-alabaster/40 transition-colors duration-500 resize-none"
                />
                {error && (
                  <p className="font-body text-red-400/80 text-[13px]">{t('form.error', locale)}</p>
                )}
                {/* MICROCOPY PENDING APPROVAL */}
                <button
                  type="submit"
                  disabled={sending}
                  className="self-start font-body text-[11px] tracking-[0.25em] text-alabaster/60 hover:text-alabaster border border-silver/15 hover:border-alabaster/40 px-10 py-4 transition-all duration-500 disabled:opacity-50 uppercase"
                >
                  {sending ? t('form.sending', locale) : t('form.send', locale)}
                </button>
              </form>
            )}
          </motion.div>
        </div>

        {/* Footer integrated */}
        <motion.footer
          initial={{ opacity: 0 }}
          animate={inView ? { opacity: 1 } : {}}
          transition={{ duration: 1.2, delay: 0.5 }}
          className="mt-20 md:mt-28 pt-10 border-t border-silver/10"
        >
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8 text-silver/60 font-body text-[11px] tracking-wide">
            {/* Left column: brand + location + contact */}
            <div className="flex flex-col gap-3">
              <span className="font-heading text-[11px] tracking-[0.25em] text-silver/70 uppercase">TEMPLE ESTATES</span>
              <span>{t('footer.location', locale)}</span>
              <a
                href="#enquiry-form"
                onClick={(e) => { e.preventDefault(); document.getElementById('enquiry-form')?.scrollIntoView({ behavior: 'smooth' }) }}
                className="hover:text-silver transition-colors duration-300"
              >
                <span suppressHydrationWarning>info@temple-estates.com</span>
              </a>
              <a href="tel:+34688361211" className="hover:text-silver transition-colors duration-300">
                <span suppressHydrationWarning>+34 688 361 211</span>
              </a>
              <a
                href="https://wa.me/34688361211"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 hover:text-silver transition-colors duration-300"
              >
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-3 h-3"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/><path d="M12 0C5.373 0 0 5.373 0 12c0 2.127.553 4.126 1.522 5.862L.062 23.537l5.782-1.515A11.94 11.94 0 0 0 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.818c-1.94 0-3.742-.573-5.256-1.558l-.377-.224-3.907 1.025 1.043-3.812-.247-.393A9.78 9.78 0 0 1 2.182 12 9.818 9.818 0 1 1 12 21.818z"/></svg>
              </a>
            </div>
            {/* Center: legal links */}
            <div className="flex items-center gap-4">
              <a href={locale === 'es' ? '/es/privacy' : '/privacy'} className="hover:text-silver transition-colors duration-300">{t('footer.privacy', locale)}</a>
              <span className="text-silver/15">·</span>
              <a href={locale === 'es' ? '/es/legal' : '/legal'} className="hover:text-silver transition-colors duration-300">{t('footer.legal', locale)}</a>
              <span className="text-silver/15">·</span>
              <a href={locale === 'es' ? '/es/cookies' : '/cookies'} className="hover:text-silver transition-colors duration-300">{t('footer.cookies', locale)}</a>
            </div>
            {/* Right: copyright */}
            <span>© {year || '2026'} Temple Estates Real Estate Agency</span>
          </div>
        </motion.footer>
      </div>
    </section>
  )
}

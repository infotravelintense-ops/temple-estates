'use client'

import { Header } from './header'
import { CookieBanner } from './cookie-banner'
import { ScrollToTop } from './scroll-to-top'
import Link from 'next/link'
import type { Locale } from '@/lib/i18n'

export function LegalPageClient({ title, content, locale }: { title: string; content: string; locale: Locale }) {
  return (
    <main className="bg-alabaster min-h-screen">
      <Header locale={locale} forceScrolledStyle />
      <section className="pt-36 md:pt-48 pb-24 md:pb-32 px-6 md:px-10">
        <div className="mx-auto max-w-[800px]">
          <h1 className="font-heading text-ink text-[22px] md:text-[32px] tracking-[0.3em] uppercase mb-20">
            {title}
          </h1>
          <div className="font-body text-ink/70 text-[15px] leading-[1.8] space-y-6 py-12 px-8 border border-silver/15">
            {content.split('\n').map((paragraph, i) => (
              <p key={i} className={paragraph.startsWith('Legal text pending') || paragraph.startsWith('Texto legal pendiente') ? 'text-taupe italic' : ''}>
                {paragraph}
              </p>
            ))}
          </div>
          <div className="mt-12">
            <Link
              href={locale === 'es' ? '/es' : '/'}
              className="font-body text-taupe/50 text-[12px] tracking-[0.15em] hover:text-ink transition-colors duration-300"
            >
              ← TEMPLE ESTATES
            </Link>
          </div>
        </div>
      </section>
      <CookieBanner locale={locale} />
      <ScrollToTop />
    </main>
  )
}

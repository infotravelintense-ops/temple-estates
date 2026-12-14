'use client'

import { Header } from './header'
import { EnquirySection } from './enquiry-section'
import { CookieBanner } from './cookie-banner'
import { ScrollToTop } from './scroll-to-top'
import type { Locale } from '@/lib/i18n'

export function EnquiriesPageClient({ locale, agentName, agentId }: { locale: Locale; agentName?: string; agentId?: string }) {
  return (
    <main className="bg-alabaster">
      <Header locale={locale} forceScrolledStyle />
      <div className="pt-28 md:pt-36">
        <EnquirySection locale={locale} agentName={agentName} agentId={agentId} />
      </div>
      <CookieBanner locale={locale} />
      <ScrollToTop />
    </main>
  )
}

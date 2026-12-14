'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import type { Locale } from '@/lib/i18n'
import { t, getLocalePath } from '@/lib/i18n'

interface HeaderProps {
  locale: Locale
  forceScrolledStyle?: boolean
}

export function Header({ locale, forceScrolledStyle = false }: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(forceScrolledStyle)

  useEffect(() => {
    if (forceScrolledStyle) { setScrolled(true); return }
    const onScroll = () => setScrolled(window.scrollY > 60)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [forceScrolledStyle])

  const navItems = [
    { key: 'nav.properties', href: getLocalePath('/properties', locale) },
    { key: 'nav.behind', href: getLocalePath('/behind-temple', locale) },
    { key: 'nav.enquiries', href: getLocalePath('/enquiries', locale) },
  ]

  const switchLocale = locale === 'en' ? 'es' : 'en'
  const switchPath = locale === 'en' ? '/es' : '/'

  const handleNavClick = (href: string) => {
    setMenuOpen(false)
    // Handle anchor links with smooth scroll
    if (href.includes('#')) {
      const hash = href.split('#')[1]
      setTimeout(() => {
        const el = document.getElementById(hash)
        if (el) el.scrollIntoView({ behavior: 'smooth' })
      }, 100)
    }
  }

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-700 ${
          scrolled ? 'bg-alabaster/95 backdrop-blur-md' : 'bg-transparent'
        }`}
      >
        <div className="mx-auto max-w-[1400px] px-6 md:px-10 relative flex items-center justify-center h-28 md:h-36">
          {/* Logo — centered */}
          <Link href={getLocalePath('/', locale)} className="relative z-50">
            <Image
              src="/assets/logo/Temple_Estates_TRANSPARENTE_FIEL.png"
              alt="Temple Estates"
              width={260}
              height={260}
              className={`transition-all duration-500 w-[180px] h-[180px] md:w-[260px] md:h-[260px] object-contain ${
                scrolled ? 'brightness-0' : ''
              }`}
              priority
            />
          </Link>

          {/* Right controls — absolute so they don't shift the centered logo */}
          <div className="absolute right-6 md:right-10 flex items-center gap-6">
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="relative z-50 w-8 h-8 flex flex-col items-end justify-center gap-[6px]"
              aria-label="Menu"
            >
              <motion.span
                animate={menuOpen ? { rotate: 45, y: 4, width: 24 } : { rotate: 0, y: 0, width: 24 }}
                className={`block h-[1px] origin-center transition-colors duration-300 ${
                  menuOpen || scrolled ? 'bg-ink' : 'bg-white'
                }`}
              />
              <motion.span
                animate={menuOpen ? { rotate: -45, y: -4, width: 24 } : { rotate: 0, y: 0, width: 18 }}
                className={`block h-[1px] origin-center transition-colors duration-300 ${
                  menuOpen || scrolled ? 'bg-ink' : 'bg-white'
                }`}
              />
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-40 bg-alabaster flex items-center justify-center"
          >
            <nav className="flex flex-col items-center gap-7 md:gap-10 px-6">
              {navItems.map((item, i) => (
                <motion.div
                  key={item.key}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.6, delay: 0.1 + i * 0.07, ease: [0.22, 1, 0.36, 1] }}
                >
                  <Link
                    href={item.href}
                    onClick={() => handleNavClick(item.href)}
                    className="font-heading text-ink text-[15px] md:text-[22px] tracking-[0.12em] md:tracking-[0.2em] whitespace-nowrap hover:text-taupe transition-colors duration-500"
                  >
                    {t(item.key, locale)}
                  </Link>
                </motion.div>
              ))}
              {/* Language selector in menu */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="mt-10 flex items-center gap-6"
              >
                <Link
                  href={locale === 'en' ? '/' : '/'}
                  onClick={() => setMenuOpen(false)}
                  className={`font-body text-[13px] tracking-[0.2em] transition-colors duration-300 ${
                    locale === 'en' ? 'text-ink' : 'text-taupe/40 hover:text-ink'
                  }`}
                >
                  EN
                </Link>
                <span className="text-silver/30 text-[11px]">|</span>
                <Link
                  href={locale === 'es' ? '/es' : '/es'}
                  onClick={() => setMenuOpen(false)}
                  className={`font-body text-[13px] tracking-[0.2em] transition-colors duration-300 ${
                    locale === 'es' ? 'text-ink' : 'text-taupe/40 hover:text-ink'
                  }`}
                >
                  ES
                </Link>
              </motion.div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

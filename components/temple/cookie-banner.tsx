'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { Locale } from '@/lib/i18n'

const copy = {
  en: {
    text: 'This website uses cookies to ensure a proper browsing experience.',
    accept: 'Accept',
    decline: 'Decline',
  },
  es: {
    text: 'Este sitio web utiliza cookies para garantizar una correcta experiencia de navegación.',
    accept: 'Aceptar',
    decline: 'Rechazar',
  },
}

export function CookieBanner({ locale = 'en' }: { locale?: Locale }) {
  const [visible, setVisible] = useState(false)
  const c = copy[locale] ?? copy.en

  useEffect(() => {
    const consent = localStorage.getItem('te_cookie_consent')
    if (!consent) {
      const timer = setTimeout(() => setVisible(true), 2500)
      return () => clearTimeout(timer)
    }
  }, [])

  function accept() {
    localStorage.setItem('te_cookie_consent', 'accepted')
    setVisible(false)
  }

  function decline() {
    localStorage.setItem('te_cookie_consent', 'declined')
    setVisible(false)
  }

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          transition={{ duration: 0.5 }}
          className="fixed bottom-6 left-6 right-6 md:left-auto md:right-8 md:max-w-md z-[60] bg-ink text-alabaster p-6 font-body text-[13px] leading-relaxed"
        >
          <p className="text-alabaster/70 mb-4">{c.text}</p>
          <div className="flex items-center gap-4">
            <button
              onClick={accept}
              className="text-[11px] tracking-[0.2em] uppercase bg-alabaster text-ink border border-ink/30 px-5 py-2 hover:border-ink/60 transition-colors duration-300"
            >
              {c.accept}
            </button>
            <button
              onClick={decline}
              className="text-[11px] tracking-[0.2em] uppercase text-alabaster/80 hover:text-alabaster transition-colors duration-300"
            >
              {c.decline}
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

'use client'

import { motion } from 'framer-motion'
import { useInView } from 'react-intersection-observer'
import type { Locale } from '@/lib/i18n'
import { t } from '@/lib/i18n'

export function EditorialNote({ locale, cmsTexts }: { locale: Locale; cmsTexts?: Record<string, string> }) {
  const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.3 })

  return (
    <section ref={ref} className="py-16 md:py-24 px-6 md:px-10">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 1.5, ease: [0.22, 1, 0.36, 1] }}
        className="mx-auto max-w-[1400px] flex items-center gap-8"
      >
        <motion.div
          initial={{ scaleX: 0 }}
          animate={inView ? { scaleX: 1 } : {}}
          transition={{ duration: 1, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="hidden md:block w-12 h-[1px] bg-silver/40 origin-left flex-shrink-0"
        />
        <p className="font-body text-taupe/60 text-[13px] md:text-[14px] tracking-wide leading-relaxed max-w-lg">
          {cmsTexts?.['editorial.note'] || t('editorial.note', locale)}
        </p>
      </motion.div>
    </section>
  )
}

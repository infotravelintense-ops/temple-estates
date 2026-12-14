'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import { useInView } from 'react-intersection-observer'

interface SectionHeadingProps {
  index: string
  title: string
  kicker?: string
  href?: string
  viewAllLabel?: string
  dark?: boolean
  className?: string
}

export function SectionHeading({
  index,
  title,
  kicker,
  href,
  viewAllLabel,
  dark = false,
  className = '',
}: SectionHeadingProps) {
  const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.3 })

  const titleColor = dark ? 'text-alabaster' : 'text-ink'
  const ruleColor = dark ? 'border-silver/15' : 'border-ink/12'
  const kickerColor = dark ? 'text-silver/45' : 'text-taupe/55'
  const linkColor = dark
    ? 'text-silver/50 hover:text-alabaster'
    : 'text-taupe/50 hover:text-ink'

  const titleEl = (
    <h2
      className={`font-heading ${titleColor} text-[26px] md:text-[36px] lg:text-[40px] tracking-[0.26em] uppercase leading-none transition-colors duration-500 ${
        href ? 'group-hover:text-taupe' : ''
      }`}
    >
      {title}
    </h2>
  )

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 28 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
      className={`border-t ${ruleColor} pt-7 md:pt-9 mb-14 md:mb-20 ${className}`}
    >
      <div className="flex items-start">
        <div className="flex-1">
          <div className="flex items-end justify-between gap-6">
            {href ? (
              <Link href={href} className="group">
                {titleEl}
              </Link>
            ) : (
              titleEl
            )}
            {href && viewAllLabel && (
              <Link
                href={href}
                className={`hidden md:block font-body ${linkColor} text-[11px] tracking-[0.25em] uppercase transition-colors duration-500 pb-2 whitespace-nowrap`}
              >
                {viewAllLabel}
              </Link>
            )}
          </div>
          {kicker && (
            <p
              className={`font-body ${kickerColor} text-[11px] md:text-[12px] tracking-[0.25em] uppercase mt-5 md:mt-6`}
            >
              {kicker}
            </p>
          )}
        </div>
      </div>
    </motion.div>
  )
}

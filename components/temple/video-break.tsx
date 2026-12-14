'use client'

import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'

interface VideoBreakProps {
  src: string
  aspectRatio?: string
}

export function VideoBreak({ src, aspectRatio = 'aspect-[21/9]' }: VideoBreakProps) {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  })
  const opacity = useTransform(scrollYProgress, [0, 0.3, 0.7, 1], [0.2, 1, 1, 0.2])

  return (
    <section ref={ref} className="py-4 md:py-8 overflow-hidden">
      <motion.div style={{ opacity }} className={`relative w-full ${aspectRatio} overflow-hidden bg-ink`}>
        <video
          autoPlay
          muted
          loop
          playsInline
          className="absolute inset-0 w-full h-full object-cover"
        >
          <source src={src} type="video/mp4" />
        </video>
      </motion.div>
    </section>
  )
}

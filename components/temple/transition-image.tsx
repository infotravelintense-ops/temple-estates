'use client'

import Image from 'next/image'
import { motion, useScroll, useTransform } from 'framer-motion'
import { useRef } from 'react'

interface TransitionImageProps {
  src: string
  alt: string
  aspectRatio?: string
  fullBleed?: boolean
}

export function TransitionImage({ src, alt, aspectRatio = 'aspect-[21/9]', fullBleed = false }: TransitionImageProps) {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  })

  const y = useTransform(scrollYProgress, [0, 1], ['0%', '-12%'])
  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [1.08, 1.02, 1])
  const opacity = useTransform(scrollYProgress, [0, 0.3, 0.7, 1], [0.3, 1, 1, 0.3])

  return (
    <section ref={ref} className={`${fullBleed ? '' : 'py-4 md:py-8'} overflow-hidden`}>
      <motion.div
        style={{ opacity }}
        className={`relative w-full ${aspectRatio} overflow-hidden`}
      >
        <motion.div
          style={{ y, scale }}
          className="absolute inset-[-15%] w-[130%] h-[130%]"
        >
          <Image
            src={src}
            alt={alt}
            fill
            className="object-cover"
            sizes="100vw"
            loading="lazy"
          />
        </motion.div>
      </motion.div>
    </section>
  )
}

'use client'

import { useState, useEffect, useCallback } from 'react'
import Image from 'next/image'
import { motion } from 'framer-motion'

interface HeroSlide {
  id: string
  imageUrl: string
  videoUrl: string | null
}

interface HeroProps {
  slides: HeroSlide[]
}

const FADE = 2.4 // crossfade seconds

function SlideMedia({
  slide,
  kenBurns,
  duration,
  priority,
}: {
  slide: HeroSlide
  kenBurns: boolean
  duration: number
  priority?: boolean
}) {
  if (slide.videoUrl) {
    return (
      <video
        key={slide.videoUrl}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        className="absolute inset-0 w-full h-full object-cover"
        poster={slide.imageUrl}
      >
        <source src={slide.videoUrl} type="video/mp4" />
      </video>
    )
  }
  return (
    <motion.div
      initial={kenBurns ? { scale: 1.09 } : { scale: 1 }}
      animate={{ scale: 1 }}
      transition={{ duration, ease: 'linear' }}
      className="absolute inset-0"
    >
      <Image
        src={slide.imageUrl ?? ''}
        alt="Temple Estates"
        fill
        className="object-cover"
        priority={priority}
        sizes="100vw"
      />
    </motion.div>
  )
}

export function Hero({ slides }: HeroProps) {
  const safeSlides = slides ?? []
  const [current, setCurrent] = useState(0)
  const [prev, setPrev] = useState(0)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const t = setTimeout(() => setReady(true), 200)
    return () => clearTimeout(t)
  }, [])

  const advance = useCallback(() => {
    setCurrent((c) => {
      setPrev(c)
      return (c + 1) % safeSlides.length
    })
  }, [safeSlides.length])

  useEffect(() => {
    if (safeSlides.length <= 1) return
    const hold = safeSlides[current]?.videoUrl ? 14000 : 9000
    const timer = setTimeout(advance, hold)
    return () => clearTimeout(timer)
  }, [current, advance, safeSlides])

  if (safeSlides.length === 0) return null

  const prevSlide = safeSlides[prev]
  const currentSlide = safeSlides[current]
  const holdSeconds = currentSlide?.videoUrl ? 14 : 9

  return (
    <section className="relative w-full h-[100svh] overflow-hidden bg-ink">
      {/* Base layer — previous slide stays fully opaque underneath */}
      {prev !== current && prevSlide && (
        <div className="absolute inset-0">
          <SlideMedia slide={prevSlide} kenBurns={false} duration={holdSeconds} />
        </div>
      )}

      {/* Top layer — current slide fades in over the base, no dark dip */}
      <motion.div
        key={currentSlide?.id ?? current}
        initial={{ opacity: prev === current ? (ready ? 1 : 0) : 0 }}
        animate={{ opacity: ready ? 1 : 0 }}
        transition={{ duration: FADE, ease: [0.33, 0, 0.2, 1] }}
        className="absolute inset-0"
      >
        <SlideMedia
          slide={currentSlide}
          kenBurns
          duration={holdSeconds + FADE}
          priority={current === 0}
        />
      </motion.div>

      {/* Cinematic overlay */}
      <div className="absolute inset-0 z-10 pointer-events-none" style={{
        background: 'linear-gradient(180deg, rgba(24,38,49,0.45) 0%, rgba(24,38,49,0.15) 25%, rgba(24,38,49,0.1) 45%, rgba(24,38,49,0.2) 65%, rgba(24,38,49,0.65) 100%)'
      }} />
      <div className="absolute inset-0 z-10 pointer-events-none" style={{
        background: 'linear-gradient(90deg, rgba(24,38,49,0.25) 0%, transparent 20%, transparent 80%, rgba(24,38,49,0.25) 100%)'
      }} />

      {/* Progress indicator */}
      {safeSlides.length > 1 && (
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 z-20 flex gap-6">
          {safeSlides.map((_: HeroSlide, i: number) => (
            <button
              key={i}
              onClick={() => { setPrev(current); setCurrent(i) }}
              className="group relative h-[1px] transition-all duration-1000 overflow-hidden"
              style={{ width: i === current ? 48 : 24 }}
              aria-label={`Slide ${i + 1}`}
            >
              <span className="absolute inset-0 bg-white/20" />
              {i === current && (
                <motion.span
                  key={`bar-${current}`}
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: holdSeconds, ease: 'linear' }}
                  className="absolute inset-0 bg-white/70 origin-left"
                />
              )}
            </button>
          ))}
        </div>
      )}

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 4, duration: 1.5 }}
        className="absolute bottom-10 right-8 md:right-12 z-20 flex flex-col items-center gap-3 drop-shadow-lg"
      >
        <span className="font-body text-white/50 text-[9px] tracking-[0.3em] uppercase" style={{ writingMode: 'vertical-lr' }}>Scroll</span>
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
          className="w-[1px] h-10 bg-white/20"
        />
      </motion.div>
    </section>
  )
}

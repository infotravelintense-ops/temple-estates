'use client'

import { useEffect } from 'react'

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error('Page error:', error)
  }, [error])

  return (
    <main className="bg-alabaster min-h-screen flex flex-col items-center justify-center px-6 text-center">
      <h1 className="font-heading text-ink text-[14px] md:text-[16px] tracking-[0.25em] uppercase mb-6">
        500
      </h1>
      <div className="w-12 h-px bg-silver/40 mb-8" />
      <p className="font-heading text-ink text-[12px] md:text-[13px] tracking-[0.2em] uppercase mb-4">
        Something Went Wrong
      </p>
      <p className="font-body text-taupe/60 text-[14px] max-w-md leading-relaxed mb-12">
        An unexpected error occurred. Please try again.
      </p>
      <button
        onClick={reset}
        className="font-body text-ink text-[11px] tracking-[0.2em] uppercase border-b border-ink/30 pb-1 hover:border-ink transition-colors duration-300"
      >
        Try Again
      </button>
    </main>
  )
}

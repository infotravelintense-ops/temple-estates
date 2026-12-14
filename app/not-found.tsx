import Link from 'next/link'

export default function NotFound() {
  return (
    <main className="bg-alabaster min-h-screen flex flex-col items-center justify-center px-6 text-center">
      <h1 className="font-heading text-ink text-[14px] md:text-[16px] tracking-[0.25em] uppercase mb-6">
        404
      </h1>
      <div className="w-12 h-px bg-silver/40 mb-8" />
      <p className="font-heading text-ink text-[12px] md:text-[13px] tracking-[0.2em] uppercase mb-4">
        Page Not Found
      </p>
      <p className="font-body text-taupe/60 text-[14px] max-w-md leading-relaxed mb-12">
        The page you are looking for does not exist or has been moved.
      </p>
      <Link
        href="/"
        className="font-body text-ink text-[11px] tracking-[0.2em] uppercase border-b border-ink/30 pb-1 hover:border-ink transition-colors duration-300"
      >
        Return Home
      </Link>
    </main>
  )
}

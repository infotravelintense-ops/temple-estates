import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: {
    default: 'Temple Estates — Costa del Sol',
    template: '%s | Temple Estates',
  },
}

export default function EsLayout({ children }: { children: React.ReactNode }) {
  return <div lang="es">{children}</div>
}

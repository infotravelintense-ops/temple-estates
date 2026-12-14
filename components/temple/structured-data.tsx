export function RealEstateAgentSchema() {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'RealEstateAgent',
    name: 'Temple Estates',
    description: 'Temple Estates represents properties of outstanding calibre on the Costa del Sol for a highly discerning clientele.',
    url: 'https://temple-estates.com',
    email: 'info@temple-estates.com',
    telephone: '+34688361211',
    areaServed: {
      '@type': 'Place',
      name: 'Costa del Sol, Spain',
    },
    address: {
      '@type': 'PostalAddress',
      addressRegion: 'Costa del Sol',
      addressCountry: 'ES',
    },
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  )
}

export function PropertySchema({ property }: {
  property: {
    name: string
    municipality: string
    price?: string | null
    bedrooms?: number | null
    bathrooms?: number | null
    builtArea?: number | null
    description?: string | null
    imageUrl?: string
  }
}) {
  const p = property ?? {}
  const schema: Record<string, any> = {
    '@context': 'https://schema.org',
    '@type': 'RealEstateListing',
    name: p?.name ?? '',
    description: p?.description ?? `${p?.name} — ${p?.municipality} · Costa del Sol · Spain`,
    url: `https://temple-estates.com/properties/${(p?.name ?? '').toLowerCase().replace(/\s+/g, '-')}`,
  }

  if (p?.imageUrl) schema.image = p.imageUrl
  if (p?.price) schema.price = p.price
  if (p?.bedrooms) schema.numberOfBedrooms = p.bedrooms
  if (p?.bathrooms) schema.numberOfBathroomsTotal = p.bathrooms
  if (p?.builtArea) schema.floorSize = { '@type': 'QuantitativeValue', value: p.builtArea, unitCode: 'MTK' }

  schema.address = {
    '@type': 'PostalAddress',
    addressLocality: p?.municipality ?? '',
    addressRegion: 'Costa del Sol',
    addressCountry: 'ES',
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  )
}

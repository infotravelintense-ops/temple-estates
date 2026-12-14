import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('Seeding Temple Estates database...')

  // ===== USERS =====
  // Hidden test account (required by platform)
  const testPassword = await bcrypt.hash('ficK6wx$Ps', 12)
  await prisma.user.upsert({
    where: { email: 'abacus-586d8d4b@example.com' },
    update: {},
    create: {
      email: 'abacus-586d8d4b@example.com',
      password: testPassword,
      name: 'System Test',
      role: 'admin',
    },
  })

  // Admin account for Temple Estates
  const adminPassword = await bcrypt.hash('TempleAdmin2026!', 12)
  await prisma.user.upsert({
    where: { email: 'cesar@temple-estates.com' },
    update: {},
    create: {
      email: 'cesar@temple-estates.com',
      password: adminPassword,
      name: 'César Espinosa',
      role: 'admin',
    },
  })

  // ===== PROPERTIES =====
  const properties = [
    {
      name: 'Villa Luxury Mijas',
      slug: 'villa-luxury-mijas',
      municipality: 'MIJAS',
      displayOrder: 1,
      homeFeatured: true,
      homeOrder: 1,
      images: [
        { url: '/assets/properties/villa-luxury-mijas-01.png', isPrimary: true, isHighRes: true },
        { url: '/assets/properties/villa-luxury-mijas-02.png', isPrimary: false, isHighRes: true },
      ],
    },
    {
      name: 'Villa Lomas',
      slug: 'villa-lomas',
      municipality: 'MARBELLA',
      displayOrder: 2,
      homeFeatured: true,
      homeOrder: 2,
      images: [
        { url: '/assets/properties/villa-lomas-01.png', isPrimary: true, isHighRes: true },
      ],
    },
    {
      name: 'Villa Ivory',
      slug: 'villa-ivory',
      municipality: 'MARBELLA',
      displayOrder: 3,
      homeFeatured: true,
      homeOrder: 3,
      images: [
        { url: '/assets/properties/villa-ivory-01.png', isPrimary: true, isHighRes: true },
      ],
    },
    {
      name: 'Villa Nature',
      slug: 'villa-nature',
      municipality: 'MIJAS',
      displayOrder: 4,
      homeFeatured: false,
      images: [
        { url: '/assets/properties/villa-nature-01.jpg', isPrimary: true, isHighRes: false },
      ],
    },
    {
      name: 'Villa Pearls',
      slug: 'villa-pearls',
      municipality: 'MIJAS',
      displayOrder: 5,
      homeFeatured: false,
      images: [
        { url: '/assets/properties/villa-pearls-01.jpg', isPrimary: true, isHighRes: false },
        { url: '/assets/properties/villa-pearls-02.jpg', isPrimary: false, isHighRes: false },
      ],
    },
    {
      name: 'Emerald View Club Residences',
      slug: 'emerald-view-club-residences',
      municipality: 'MIJAS',
      displayOrder: 6,
      homeFeatured: true,
      homeOrder: 4,
      images: [
        { url: '/assets/properties/emerald-view-club-residences-01.png', isPrimary: true, isHighRes: true },
      ],
    },
    {
      name: 'Térmica Beach',
      slug: 'termica-beach',
      municipality: 'MÁLAGA',
      displayOrder: 7,
      homeFeatured: false,
      images: [
        { url: '/assets/properties/termica-beach-01.png', isPrimary: true, isHighRes: true },
        { url: '/assets/properties/termica-beach-02.png', isPrimary: false, isHighRes: true },
        { url: '/assets/properties/termica-beach-03.png', isPrimary: false, isHighRes: true },
        { url: '/assets/properties/termica-beach-04.jpg', isPrimary: false, isHighRes: false },
        { url: '/assets/properties/termica-beach-05.jpg', isPrimary: false, isHighRes: false },
      ],
    },
    {
      name: 'Térmica',
      slug: 'termica',
      municipality: 'MÁLAGA',
      displayOrder: 8,
      homeFeatured: false,
      images: [
        { url: '/assets/properties/termica-01.jpg', isPrimary: true, isHighRes: false },
      ],
    },
    {
      name: 'Málaga Skyline',
      slug: 'malaga-skyline',
      municipality: 'MÁLAGA',
      displayOrder: 9,
      homeFeatured: false,
      images: [
        { url: '/assets/properties/malaga-skyline-01.jpg', isPrimary: true, isHighRes: false },
      ],
    },
  ]

  for (const prop of properties) {
    const existing = await prisma.property.findUnique({ where: { slug: prop.slug } })
    if (existing) {
      console.log(`Property ${prop.name} already exists, skipping.`)
      continue
    }
    const property = await prisma.property.create({
      data: {
        name: prop.name,
        slug: prop.slug,
        municipality: prop.municipality,
        location: 'COSTA DEL SOL · SPAIN',
        displayOrder: prop.displayOrder,
        homeFeatured: prop.homeFeatured,
        homeOrder: prop.homeOrder ?? null,
        published: true,
      },
    })

    for (let i = 0; i < prop.images.length; i++) {
      const img = prop.images[i]
      if (!img) continue
      await prisma.propertyImage.create({
        data: {
          propertyId: property.id,
          url: img.url,
          alt: prop.name,
          isPrimary: img.isPrimary,
          isHighRes: img.isHighRes,
          displayOrder: i,
        },
      })
    }
    console.log(`Created property: ${prop.name}`)
  }

  // ===== TEAM MEMBERS =====
  const teamMembers = [
    { name: 'Elizabeth Löfwenslott', role: 'Client Relations', email: 'elizabeth@temple-estates.com', photoUrl: '/assets/team/01_Elizabeth_Lofwenslott__Client_Relations.png', displayOrder: 1 },
    { name: 'César Espinosa', role: 'Founder & Director', email: 'cesar@temple-estates.com', photoUrl: '/assets/team/02_Cesar_Espinosa__Founder_&_Director.png', displayOrder: 2 },
    { name: 'Mikael Löfwenslott', role: 'Acquisitions', email: 'mikael@temple-estates.com', photoUrl: '/assets/team/03_Mikael_Lofwenslott__Acquisitions.png', displayOrder: 3 },
    { name: 'Mayte Laure', role: 'Client Services', email: 'mayte@temple-estates.com', photoUrl: '/assets/team/04_Mayte_Laure__Client_Services.png', displayOrder: 4 },
    { name: 'Patricia Jiménez', role: 'Legal Counsel', email: 'patricia@temple-estates.com', photoUrl: '/assets/team/05_Patricia_Jimenez__Legal_Counsel.png', displayOrder: 5 },
    { name: 'Thomas Barrie', role: 'Negotiations', email: 'thomas@temple-estates.com', photoUrl: '/assets/team/06_Thomas_Barrie__Negotiations.png', displayOrder: 6 },
    { name: 'Mirca Seppänen', role: 'Buyer Relations', email: 'mirca@temple-estates.com', photoUrl: '/assets/team/07_Mirca_Seppanen__Buyer_Relations.png', displayOrder: 7 },
    { name: 'Peter Lowe', role: 'Property Strategy', email: 'peter@temple-estates.com', photoUrl: '/assets/team/08_Peter_Lowe__Property_Strategy.png', displayOrder: 8 },
  ]

  for (const member of teamMembers) {
    await prisma.teamMember.upsert({
      where: { id: `team-${member.displayOrder}` },
      update: member,
      create: { id: `team-${member.displayOrder}`, ...member },
    })
  }
  console.log('Team members seeded.')

  // ===== HERO SLIDES =====
  // Using high-res property images and videos for hero
  // NOT using casatalaya.mp4 (contains "casavento" branding from third party)
  // hero-1 (sea-mount video with pool/people) removed by César's request
  const heroSlides = [
    {
      id: 'hero-2',
      imageUrl: '/assets/properties/villa-lomas-01.png',
      videoUrl: '/assets/videos/atelier-4.mp4',
      displayOrder: 1,
    },
    {
      id: 'hero-3',
      imageUrl: '/assets/properties/villa-ivory-01.png',
      videoUrl: null,
      displayOrder: 2,
    },
    {
      id: 'hero-4',
      imageUrl: '/assets/properties/emerald-view-club-residences-01.png',
      videoUrl: null,
      displayOrder: 3,
    },
  ]

  for (const slide of heroSlides) {
    await prisma.heroSlide.upsert({
      where: { id: slide.id },
      update: slide,
      create: { ...slide, active: true },
    })
  }
  console.log('Hero slides seeded.')

  // ===== CMS TEXTS =====
  const siteTexts = [
    { key: 'temple.p1', label: 'Temple Estates — Párrafo 1', category: 'home',
      textEn: 'Temple Estates is the real estate firm whose identity has been shaped by the distinguished residential traditions of Spain and Northern Europe. At its helm, César Espinosa brings more than three decades of experience and the discernment that defines its portfolio.',
      textEs: 'Temple Estates es la firma inmobiliaria cuya identidad ha sido forjada por las distinguidas tradiciones residenciales de España y el Norte de Europa. Al frente, César Espinosa aporta más de tres décadas de experiencia y el criterio que define su cartera.' },
    { key: 'temple.p2', label: 'Temple Estates — Párrafo 2', category: 'home',
      textEn: 'The firm represents properties of outstanding calibre on the Costa del Sol for a highly discerning clientele. The selection of each residence reflects a conviction: the prestige of Temple Estates begins with what it chooses to represent.',
      textEs: 'La firma representa propiedades de calibre excepcional en la Costa del Sol para una clientela de máxima exigencia. La selección de cada residencia refleja una convicción: el prestigio de Temple Estates comienza por lo que elige representar.' },
    { key: 'behind.p1', label: 'Behind Temple — Párrafo 1', category: 'behind',
      textEn: 'The Temple Estates team brings together experience, international training and judgement honed across European cultures. Its members contribute individual perspectives and an understanding of the priorities of clients accustomed to choosing with discernment.',
      textEs: 'El equipo de Temple Estates reúne experiencia, formación internacional y un criterio perfeccionado a través de diversas culturas europeas. Sus miembros aportan perspectivas individuales y una comprensión de las prioridades de clientes acostumbrados a elegir con discernimiento.' },
    { key: 'behind.p2', label: 'Behind Temple — Cita destacada', category: 'behind',
      textEn: "A firm's professional standing is reflected in the people who represent it.",
      textEs: 'La posición profesional de una firma se refleja en las personas que la representan.' },
    { key: 'editorial.note', label: 'Nota editorial (bajo el hero)', category: 'home',
      textEn: 'All imagery throughout this website is drawn exclusively from properties represented by Temple Estates.',
      textEs: 'Todas las imágenes de este sitio web proceden exclusivamente de propiedades representadas por Temple Estates.' },
    { key: 'property.editorial', label: 'Texto editorial en fichas de propiedad', category: 'properties',
      textEn: 'Represented exclusively by Temple Estates. For detailed information, viewing arrangements or any enquiry regarding this property, please contact us directly.',
      textEs: 'Representada en exclusiva por Temple Estates. Para información detallada, concertar visitas o cualquier consulta sobre esta propiedad, contacte con nosotros directamente.' },
    { key: 'legal.privacy', label: 'Política de Privacidad', category: 'legal',
      textEn: 'Legal text pending — to be provided by Temple Estates.',
      textEs: 'Texto legal pendiente — será proporcionado por Temple Estates.' },
    { key: 'legal.terms', label: 'Aviso Legal', category: 'legal',
      textEn: 'Legal text pending — to be provided by Temple Estates.',
      textEs: 'Texto legal pendiente — será proporcionado por Temple Estates.' },
    { key: 'legal.cookies', label: 'Política de Cookies', category: 'legal',
      textEn: 'Legal text pending — to be provided by Temple Estates.',
      textEs: 'Texto legal pendiente — será proporcionado por Temple Estates.' },
  ]
  for (const st of siteTexts) {
    await prisma.siteText.upsert({
      where: { key: st.key },
      update: {},
      create: st,
    })
  }
  console.log('Site texts seeded.')

  console.log('Seed completed successfully!')
}

main()
  .catch((e) => {
    console.error('Seed error:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })

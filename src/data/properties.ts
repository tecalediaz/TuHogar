import type { Property, PropertyType } from '../types/property'

const u = (id: string, w = 1200) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`

export const properties: Property[] = [
  {
    id: 'p01',
    slug: 'palermo-loft-vidriera',
    title: 'Loft con vidriera y sol norte',
    type: 'departamento',
    zone: 'Palermo',
    price: 980_000,
    currency: 'ARS',
    rooms: 3,
    bedrooms: 2,
    bathrooms: 2,
    sqm: 92,
    parking: true,
    pets: true,
    expenses: 95_000,
    images: [
      u('photo-1600607687939-ce8a6c25118c'),
      u('photo-1600215884584-fe18fd59c1d5'),
      u('photo-1600566752355-35792a5efd85'),
      u('photo-1522708323590-d24dbb6b0267'),
    ],
    description:
      'Departamento tipo loft con planta integrada, cocina con isla y amplia vidriera hacia el balcón corrido. Muy luminoso, orientación norte, pisos de roble y detalles en hierro pintado. Edificio con sum, laundry y seguridad 24 hs. Ideal pareja o profesional que trabaja desde casa.',
    amenities: ['Balcón', 'Sum', 'Laundry', 'Seguridad 24 hs', 'Aire acond.', 'Calefacción por piso'],
    featured: true,
    coords: [-34.583, -58.4336],
    publishedAt: '2026-04-12',
  },
  {
    id: 'p02',
    slug: 'recoleta-clasico-frente-parque',
    title: 'Clásico frente a plaza con detalles originales',
    type: 'departamento',
    zone: 'Recoleta',
    price: 1_250_000,
    currency: 'ARS',
    rooms: 4,
    bedrooms: 3,
    bathrooms: 2,
    sqm: 118,
    parking: true,
    pets: false,
    expenses: 140_000,
    images: [
      u('photo-1600585154340-be6160bdb1f3'),
      u('photo-1600047509807-ba8f99d2cdde'),
      u('photo-1570129477492-45c003edd2cb'),
      u('photo-1600566753089-00f7107bdd90'),
    ],
    description:
      'Semipiso con categoría en edificio patrimonial. Pisos de parquet originales restaurados, techos altos con molduras y living comedor amplio. Cocina independiente con comedor diario. Vista despejada a plaza arbolada. Acceso por ascensor principal y de servicio.',
    amenities: ['Ascensor', 'Baulera', 'Vestidor', 'Horno', 'Lavarropas', 'Portero eléctrico'],
    featured: true,
    coords: [-34.5889, -58.3932],
    publishedAt: '2026-04-02',
  },
  {
    id: 'p15',
    slug: 'palermo-casa-moderna-amoblada',
    title: 'Casa moderna amoblada con diseño contemporáneo',
    type: 'casa',
    zone: 'Palermo',
    price: 950_000,
    currency: 'ARS',
    rooms: 3,
    bedrooms: 1,
    bathrooms: 1,
    sqm: 58,
    parking: false,
    pets: false,
    expenses: null,
    images: [
      '/properties/p15-casa-moderna-amoblada/01-living.png',
      '/properties/p15-casa-moderna-amoblada/02-dormitorio.png',
      '/properties/p15-casa-moderna-amoblada/03-dormitorio-detalle.png',
      '/properties/p15-casa-moderna-amoblada/04-dormitorio-placard.png',
      '/properties/p15-casa-moderna-amoblada/05-cocina-comedor.png',
      '/properties/p15-casa-moderna-amoblada/06-cocina.png',
      '/properties/p15-casa-moderna-amoblada/07-bano.png',
    ],
    description:
      'Casa reciclada a nuevo con terminaciones actuales y mobiliario incluido. Living comedor integrado con divisor de madera y mesa de trabajo, cocina equipada con anafe, horno eléctrico y heladera bajo mesada. Dormitorio con placard a medida, espejo de piso y luz indirecta. Baño completo con vanitory, bidet y espejo retroiluminado. Pisos de madera, cortinas a medida y listo para mudarse.',
    amenities: [
      'Amoblado',
      'Cocina equipada',
      'Placard a medida',
      'Luz LED',
      'Aire acond.',
      'Mesa de trabajo',
    ],
    featured: true,
    coords: [-34.587, -58.425],
    publishedAt: '2026-05-20',
  },
  {
    id: 'p16',
    slug: 'san-isidro-casa-jardin',
    title: 'Casa con jardín y parrilla en barrio cerrado',
    type: 'casa',
    zone: 'San Isidro',
    price: 1_420_000,
    currency: 'ARS',
    rooms: 5,
    bedrooms: 3,
    bathrooms: 2,
    sqm: 185,
    parking: true,
    pets: true,
    expenses: null,
    images: [
      u('photo-1600596542815-ffad4c1539a9'),
      u('photo-1600585154528-990dced4a0c2'),
      u('photo-1600566753089-00f7107bdd90'),
      u('photo-1570129477492-45c003edd2cb'),
    ],
    description:
      'Casa en dos plantas con living comedor al jardín, cocina con isla y despensa. Suite principal con vestidor y baño en suite. Segundo piso con dos dormitorios y baño compartido. Jardín con parrilla, galería semicubierta y espacio para mascotas. Barrio con seguridad y acceso rápido a ramal.',
    amenities: ['Jardín', 'Parrilla', 'Cochera cubierta', 'Suite', 'Seguridad', 'Mascotas'],
    featured: true,
    coords: [-34.473, -58.527],
    publishedAt: '2026-05-15',
  },
  {
    id: 'p17',
    slug: 'recoleta-hotel-boutique-suite',
    title: 'Suite boutique con servicio de hotel',
    type: 'hotel',
    zone: 'Recoleta',
    price: 1_680_000,
    currency: 'ARS',
    rooms: 2,
    bedrooms: 1,
    bathrooms: 1,
    sqm: 48,
    parking: true,
    pets: false,
    expenses: null,
    images: [
      u('photo-1566073770569-50927d59f879'),
      u('photo-1582719478250-c89cae4dc85b'),
      u('photo-1611892440507-42a806e854f9'),
      u('photo-1590490360182-c33d57733427'),
    ],
    description:
      'Suite amoblada en hotel boutique de categoría. Incluye limpieza diaria, ropa de cama premium, minibar y room service. Lobby con conserjería, desayuno opcional y acceso a gimnasio. Ideal estadías ejecutivas o turismo de lujo en zona cultural.',
    amenities: ['Servicio de limpieza', 'Room service', 'Conserjería', 'Gimnasio', 'Wi‑Fi', 'Desayuno'],
    featured: true,
    coords: [-34.591, -58.392],
    publishedAt: '2026-05-10',
  },
  {
    id: 'p18',
    slug: 'palermo-hotel-ejecutivo',
    title: 'Habitación ejecutiva con amenities premium',
    type: 'hotel',
    zone: 'Palermo',
    price: 1_150_000,
    currency: 'ARS',
    rooms: 1,
    bedrooms: 1,
    bathrooms: 1,
    sqm: 36,
    parking: false,
    pets: false,
    expenses: null,
    images: [
      u('photo-1582719478250-c89cae4dc85b'),
      u('photo-1566073770569-50927d59f879'),
      u('photo-1590490360182-c33d57733427'),
      u('photo-1611892440507-42a806e854f9'),
    ],
    description:
      'Habitación tipo ejecutiva en hotel de diseño con cama king, escritorio amplio y smart TV. Baño con ducha de lluvia y amenities de autor. Recepción 24 hs, coworking en planta baja y café de especialidad incluido. A pasos de oficinas y gastronomía de Palermo.',
    amenities: ['Recepción 24 hs', 'Coworking', 'Smart TV', 'Café incluido', 'Aire acond.', 'Seguridad'],
    featured: true,
    coords: [-34.578, -58.428],
    publishedAt: '2026-05-05',
  },
  {
    id: 'p19',
    slug: 'pilar-cabana-bosque',
    title: 'Cabaña de madera entre pinos con deck',
    type: 'cabana',
    zone: 'Pilar',
    price: 720_000,
    currency: 'ARS',
    rooms: 3,
    bedrooms: 2,
    bathrooms: 1,
    sqm: 72,
    parking: true,
    pets: true,
    expenses: null,
    images: [
      u('photo-1449158743715-0a90bed13894'),
      u('photo-1518780669619-635660ad6291'),
      u('photo-1502672260266-1c1ef2d93688'),
      u('photo-1600585154340-be6160bdb1f3'),
    ],
    description:
      'Cabaña de madera con living comedor, hogar a leña y cocina equipada. Dos dormitorios con placard y baño completo. Deck exterior con parrilla y vista al bosque. Entorno tranquilo, ideal fines de semana o home office con aire puro. Acceso por ruta y cochera cubierta.',
    amenities: ['Hogar a leña', 'Deck', 'Parrilla', 'Cochera', 'Mascotas', 'Wi‑Fi'],
    featured: true,
    coords: [-34.458, -58.912],
    publishedAt: '2026-04-28',
  },
  {
    id: 'p20',
    slug: 'la-plata-cabana-lago',
    title: 'Cabaña frente al lago con muelle privado',
    type: 'cabana',
    zone: 'La Plata',
    price: 850_000,
    currency: 'ARS',
    rooms: 4,
    bedrooms: 2,
    bathrooms: 2,
    sqm: 95,
    parking: true,
    pets: true,
    expenses: null,
    images: [
      u('photo-1518780669619-635660ad6291'),
      u('photo-1449158743715-0a90bed13894'),
      u('photo-1502672260266-1c1ef2d93688'),
      u('photo-1600596542815-ffad4c1539a9'),
    ],
    description:
      'Cabaña de dos plantas con ventanales al lago y galería con hamacas. Planta baja con living, comedor y cocina abierta; arriba, dos suites con vista al agua. Muelle privado para kayak, parrilla techada y espacio guarda-bicicletas. Refugio perfecto para desconectar sin renunciar al confort.',
    amenities: ['Vista al lago', 'Muelle', 'Parrilla', 'Kayak', 'Galería', 'Mascotas'],
    featured: true,
    coords: [-34.921, -57.954],
    publishedAt: '2026-04-22',
  },
]

export function getPropertyBySlug(slug: string): Property | undefined {
  return properties.find((p) => p.slug === slug)
}

export function getFeaturedProperties(limit = 8): Property[] {
  return properties.filter((p) => p.featured).slice(0, limit)
}

export function getSimilarProperties(current: Property, limit = 3): Property[] {
  const pool = properties.filter((p) => p.id !== current.id)
  const sameType = pool.filter((p) => p.type === current.type)
  const others = pool.filter((p) => p.type !== current.type)
  return [...sameType, ...others].slice(0, limit)
}

export type PropertySort = 'price-asc' | 'price-desc' | 'recent'

export interface PropertyFilters {
  tipo?: '' | PropertyType
  zona?: string
  precioMin?: number
  precioMax?: number
  ambientes?: '' | '1' | '2' | '3' | '4'
  sort?: PropertySort
}

export function filterProperties(list: Property[], f: PropertyFilters): Property[] {
  let out = list.filter((p) => {
    if (f.tipo && f.tipo !== p.type) return false
    if (f.zona && f.zona !== p.zone) return false
    const min = f.precioMin
    const max = f.precioMax
    if (min != null && p.price < min) return false
    if (max != null && p.price > max) return false
    if (f.ambientes) {
      const a = f.ambientes
      if (a === '4') {
        if (p.rooms < 4) return false
      } else {
        const n = Number(a)
        if (a === '1') {
          if (p.rooms !== 1) return false
        } else if (p.rooms !== n) return false
      }
    }
    return true
  })

  const sort = f.sort ?? 'recent'
  out = [...out].sort((a, b) => {
    if (sort === 'price-asc') return a.price - b.price
    if (sort === 'price-desc') return b.price - a.price
    return b.publishedAt.localeCompare(a.publishedAt)
  })
  return out
}

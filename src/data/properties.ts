import type { Property, PropertyType } from '../types/property'

function photos(slug: string, count: number): string[] {
  return Array.from({ length: count }, (_, i) => `/properties/${slug}/0${i + 1}.webp`)
}

export const properties: Property[] = [
  {
    id: 'p01',
    ref: 1,
    slug: 'palermo-loft-balcon',
    title: 'Loft de doble altura con vista abierta',
    type: 'departamento',
    zone: 'Palermo',
    price: 1_180_000,
    currency: 'ARS',
    rooms: 2,
    bedrooms: 1,
    bathrooms: 1,
    sqm: 74,
    parking: true,
    pets: true,
    expenses: 138_000,
    availableFrom: null,
    images: photos('palermo-loft-balcon', 5),
    description:
      'Loft en piso 11 con living de doble altura y ventanales de piso a techo hacia el oeste: atardeceres sobre Palermo Hollywood todos los días. Planta baja integrada con cocina abierta y barra; en el entrepiso, dormitorio con placard y escritorio. Baño completo con ducha de vidrio. Edificio con SUM, laundry, gimnasio y seguridad 24 hs, a dos cuadras de la línea D.',
    amenities: ['Doble altura', 'Cochera fija', 'Gimnasio', 'Laundry', 'Seguridad 24 hs', 'Aire acond. frío/calor'],
    featured: true,
    coords: [-34.5812, -58.4339],
    publishedAt: '2026-11-28',
    notes: [
      { x: 0.3, y: 0.24, es: 'Doble altura', en: 'Double height' },
      { x: 0.2, y: 0.56, es: 'Ventanal al oeste', en: 'West-facing windows' },
      { x: 0.58, y: 0.71, es: 'Living integrado', en: 'Open living area' },
    ],
  },
  {
    id: 'p02',
    ref: 2,
    slug: 'recoleta-semipiso-frances',
    title: 'Semipiso francés con techos artesonados',
    type: 'departamento',
    zone: 'Recoleta',
    price: 1_950_000,
    currency: 'ARS',
    rooms: 4,
    bedrooms: 3,
    bathrooms: 2,
    sqm: 138,
    parking: false,
    pets: false,
    expenses: 245_000,
    availableFrom: '2027-01-05',
    images: photos('recoleta-semipiso-frances', 5),
    description:
      'Semipiso en edificio de estilo francés de 1928, a metros de Plaza Vicente López. Living comedor de 38 m² con techos artesonados, chimenea revestida en mármol y tres balcones franceses a la calle arbolada. Tres dormitorios, el principal en suite. Pisos de roble restaurados, calefacción central y palier semiprivado.',
    amenities: ['Balcones franceses', 'Chimenea', 'Suite', 'Calefacción central', 'Palier semiprivado', 'Baulera'],
    featured: true,
    coords: [-34.5893, -58.3916],
    publishedAt: '2026-11-21',
  },
  {
    id: 'p03',
    ref: 3,
    slug: 'san-telmo-ph-patio',
    title: 'PH reciclado con patio y terraza propia',
    type: 'ph',
    zone: 'San Telmo',
    price: 890_000,
    currency: 'ARS',
    rooms: 3,
    bedrooms: 2,
    bathrooms: 1,
    sqm: 96,
    parking: false,
    pets: true,
    expenses: 28_000,
    availableFrom: null,
    images: photos('san-telmo-ph-patio', 4),
    description:
      'PH al frente, sin expensas altas y con entrada independiente. Reciclado completo conservando lo que vale: techos de 4 metros, puertas de cedro y piso de mosaico calcáreo original en la galería. Living luminoso, cocina nueva con anafe a gas y dos dormitorios. Patio con parrilla y terraza propia. A tres cuadras de Plaza Dorrego.',
    amenities: ['Patio', 'Terraza propia', 'Parrilla', 'Techos altos', 'Mosaico original', 'Mascotas'],
    featured: true,
    coords: [-34.6217, -58.3725],
    publishedAt: '2026-11-25',
  },
  {
    id: 'p04',
    ref: 4,
    slug: 'belgrano-3-ambientes-luminoso',
    title: 'Tres ambientes al frente con balcón corrido',
    type: 'departamento',
    zone: 'Belgrano',
    price: 1_090_000,
    currency: 'ARS',
    rooms: 3,
    bedrooms: 2,
    bathrooms: 2,
    sqm: 86,
    parking: true,
    pets: true,
    expenses: 152_000,
    availableFrom: null,
    images: photos('belgrano-3-ambientes-luminoso', 5),
    description:
      'Departamento al frente en Belgrano R, piso 6 con balcón corrido y vista a las copas de los árboles. Living comedor amplio con piso de madera, cocina integrada con desayunador y dos dormitorios con placard, uno en suite. Cochera fija y baulera. A cuatro cuadras de la estación Belgrano R del Mitre.',
    amenities: ['Balcón corrido', 'Cochera fija', 'Baulera', 'Suite', 'Piso de madera', 'Mascotas'],
    featured: true,
    coords: [-34.5672, -58.4598],
    publishedAt: '2026-11-18',
  },
  {
    id: 'p05',
    ref: 5,
    slug: 'nunez-2-ambientes-amenities',
    title: 'Dos ambientes a estrenar con amenities',
    type: 'departamento',
    zone: 'Núñez',
    price: 820_000,
    currency: 'ARS',
    rooms: 2,
    bedrooms: 1,
    bathrooms: 1,
    sqm: 54,
    parking: false,
    pets: true,
    expenses: 118_000,
    availableFrom: null,
    images: photos('nunez-2-ambientes-amenities', 4),
    description:
      'A estrenar en edificio con pileta climatizada, gimnasio y cowork. Living con salida a balcón, cocina blanca equipada con horno y anafe eléctrico, dormitorio con placard completo y baño con ducha. Carpinterías DVH y aire frío/calor en todos los ambientes. A pasos de Av. Cabildo y del tren Mitre.',
    amenities: ['A estrenar', 'Pileta climatizada', 'Gimnasio', 'Cowork', 'DVH', 'Balcón'],
    featured: true,
    coords: [-34.5447, -58.4628],
    publishedAt: '2026-11-30',
  },
  {
    id: 'p06',
    ref: 6,
    slug: 'vicente-lopez-casa-jardin',
    title: 'Casa de autor con jardín y árbol centenario',
    type: 'casa',
    zone: 'Vicente López',
    price: 2_450_000,
    currency: 'ARS',
    rooms: 5,
    bedrooms: 3,
    bathrooms: 3,
    sqm: 230,
    parking: true,
    pets: true,
    expenses: null,
    availableFrom: '2027-02-01',
    images: photos('vicente-lopez-casa-jardin', 5),
    description:
      'Casa contemporánea en dos plantas sobre lote de 420 m² en el bajo de Vicente López, a cinco cuadras del río. Planta baja con living de doble altura vidriado al jardín, cocina con isla y escritorio. Arriba, tres dormitorios, el principal en suite con vestidor. Jardín con un tipa centenario, galería y cochera para dos autos.',
    amenities: ['Jardín', 'Doble altura', 'Suite con vestidor', 'Cochera doble', 'Galería', 'Mascotas'],
    featured: true,
    coords: [-34.5236, -58.4752],
    publishedAt: '2026-11-12',
  },
  {
    id: 'p07',
    ref: 7,
    slug: 'san-isidro-casa-pileta',
    title: 'Casa blanca con pileta en barrio residencial',
    type: 'casa',
    zone: 'San Isidro',
    price: 2_900_000,
    currency: 'ARS',
    rooms: 6,
    bedrooms: 4,
    bathrooms: 3,
    sqm: 285,
    parking: true,
    pets: true,
    expenses: 190_000,
    availableFrom: null,
    images: photos('san-isidro-casa-pileta', 5),
    description:
      'Casa moderna en barrio con seguridad en San Isidro, cerca de Av. Márquez. Living comedor con ventanales corredizos a la pileta de 9 metros y al solárium. Cocina con isla y comedor diario, playroom y cuatro dormitorios, dos en suite. Parque con riego automático, quincho con parrilla y cochera cubierta para dos autos.',
    amenities: ['Pileta', 'Quincho', 'Parrilla', 'Playroom', 'Seguridad', 'Riego automático'],
    featured: true,
    coords: [-34.4793, -58.5296],
    publishedAt: '2026-11-08',
  },
  {
    id: 'p08',
    ref: 8,
    slug: 'nordelta-casa-laguna',
    title: 'Casa sobre la laguna con muelle propio',
    type: 'casa',
    zone: 'Nordelta',
    price: 2_650_000,
    currency: 'ARS',
    rooms: 5,
    bedrooms: 3,
    bathrooms: 2,
    sqm: 210,
    parking: true,
    pets: true,
    expenses: 240_000,
    availableFrom: '2026-12-20',
    images: photos('nordelta-casa-laguna', 5),
    description:
      'Casa en lote al agua en uno de los barrios de Nordelta, con muelle propio y salida náutica. Fachada de hormigón y madera, living con ventanales a la laguna, cocina integrada y tres dormitorios con baño compartido y suite. Deck, parrilla y jardín con iluminación. Acceso a SUM, canchas y colegios del barrio.',
    amenities: ['Al agua', 'Muelle', 'Deck', 'Parrilla', 'Seguridad 24 hs', 'Mascotas'],
    featured: true,
    coords: [-34.4049, -58.6431],
    publishedAt: '2026-11-03',
  },
  {
    id: 'p09',
    ref: 9,
    slug: 'pilar-casa-barrio-parque',
    title: 'Casa en barrio parque con galería y fogonero',
    type: 'casa',
    zone: 'Pilar',
    price: 1_450_000,
    currency: 'ARS',
    rooms: 4,
    bedrooms: 3,
    bathrooms: 2,
    sqm: 168,
    parking: true,
    pets: true,
    expenses: 145_000,
    availableFrom: null,
    images: photos('pilar-casa-barrio-parque', 5),
    description:
      'Casa en una planta y media dentro de barrio parque sobre Panamericana ramal Pilar. Fachada de madera y revoque, living con hogar a leña y salida a galería con fogonero. Cocina independiente, tres dormitorios y estudio. Lote parquizado de 800 m² con árboles maduros. Ideal familia con chicos y home office.',
    amenities: ['Hogar a leña', 'Galería', 'Fogonero', 'Estudio', 'Lote 800 m²', 'Mascotas'],
    featured: true,
    coords: [-34.4472, -58.9108],
    publishedAt: '2026-10-29',
  },
  {
    id: 'p10',
    ref: 10,
    slug: 'villa-crespo-2-ambientes-balcon',
    title: 'Dos ambientes con balcón aterrazado',
    type: 'departamento',
    zone: 'Villa Crespo',
    price: 760_000,
    currency: 'ARS',
    rooms: 2,
    bedrooms: 1,
    bathrooms: 1,
    sqm: 49,
    parking: false,
    pets: true,
    expenses: 86_000,
    availableFrom: null,
    images: photos('villa-crespo-2-ambientes-balcon', 4),
    description:
      'Dos ambientes con balcón aterrazado de 9 m² en edificio de 2019, a una cuadra de Av. Corrientes y del subte B. Living comedor con piso de porcelanato y mesa de trabajo, dormitorio con placard y luz natural todo el día. Edificio con terraza de uso común con parrilla y laundry.',
    amenities: ['Balcón aterrazado', 'Terraza común', 'Parrilla', 'Laundry', 'Luminoso', 'Mascotas'],
    featured: false,
    coords: [-34.5994, -58.4393],
    publishedAt: '2026-11-26',
  },
  {
    id: 'p11',
    ref: 11,
    slug: 'colegiales-monoambiente',
    title: 'Monoambiente divisible cerca de Federico Lacroze',
    type: 'departamento',
    zone: 'Colegiales',
    price: 560_000,
    currency: 'ARS',
    rooms: 1,
    bedrooms: 0,
    bathrooms: 1,
    sqm: 36,
    parking: false,
    pets: false,
    expenses: 64_000,
    availableFrom: null,
    images: photos('colegiales-monoambiente', 3),
    description:
      'Monoambiente amplio y divisible en edificio chico de Colegiales, contrafrente silencioso. Cocina separada con comedor diario, baño completo y placard de pared a pared. Ideal primera vivienda o estudiante: a cuatro cuadras del subte B en Federico Lacroze y del Mercado de Pulgas.',
    amenities: ['Divisible', 'Contrafrente', 'Cocina separada', 'Placard', 'Apto profesional', 'Luminoso'],
    featured: false,
    coords: [-34.5768, -58.4478],
    publishedAt: '2026-11-15',
  },
  {
    id: 'p12',
    ref: 12,
    slug: 'caballito-4-ambientes',
    title: 'Cuatro ambientes frente a Parque Rivadavia',
    type: 'departamento',
    zone: 'Caballito',
    price: 1_240_000,
    currency: 'ARS',
    rooms: 4,
    bedrooms: 3,
    bathrooms: 2,
    sqm: 104,
    parking: true,
    pets: false,
    expenses: 168_000,
    availableFrom: '2027-01-15',
    images: photos('caballito-4-ambientes', 3),
    description:
      'Departamento de categoría frente a Parque Rivadavia, piso 8 con vista verde. Living comedor en L, cocina con lavadero independiente, tres dormitorios y dos baños completos. Dependencia de servicio convertida en escritorio. Cochera y baulera. A dos cuadras de la línea A y de Av. Rivadavia.',
    amenities: ['Vista al parque', 'Cochera', 'Baulera', 'Lavadero', 'Escritorio', 'Calefacción central'],
    featured: false,
    coords: [-34.6188, -58.4344],
    publishedAt: '2026-11-10',
  },
]

export function getPropertyBySlug(slug: string): Property | undefined {
  return properties.find((p) => p.slug === slug)
}

export function getFeaturedProperties(limit = 8): Property[] {
  return properties.filter((p) => p.featured).slice(0, limit)
}

export function countByType(type: PropertyType): number {
  return properties.filter((p) => p.type === type).length
}

export function countByZone(zone: string): number {
  return properties.filter((p) => p.zone === zone).length
}

/** Alquiler + expensas: lo que se paga por mes. */
export function monthlyTotal(p: Property): number {
  return p.price + (p.expenses ?? 0)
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

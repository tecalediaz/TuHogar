import type { Property } from '../types/property'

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
    id: 'p03',
    slug: 'belgrano-tres-ambientes-al-frente',
    title: 'Tres ambientes al frente con balcón francés',
    type: 'departamento',
    zone: 'Belgrano',
    price: 890_000,
    currency: 'ARS',
    rooms: 3,
    bedrooms: 2,
    bathrooms: 1,
    sqm: 78,
    parking: false,
    pets: true,
    expenses: 72_000,
    images: [
      u('photo-1560448204-e02f11c3d0e2'),
      u('photo-1600607687644-c7171b42498f'),
      u('photo-1600585154528-990dced4a0c2'),
      u('photo-1600215874422-463e010272c0'),
    ],
    description:
      'Departamento reciclado con criterio, muy bien distribuido. Living comedor con salida a balcón francés, cocina integrada con mesada de silestone. Dormitorio principal en suite con placard a medida. Zona céntrica de Belgrano con comercios y transporte a pasos.',
    amenities: ['Balcón francés', 'Placards', 'Cocina integrada', 'Luz LED', 'Portero visor'],
    featured: true,
    coords: [-34.562, -58.458],
    publishedAt: '2026-03-28',
  },
  {
    id: 'p04',
    slug: 'nunez-casa-dos-plantas',
    title: 'Casa de dos plantas con patio y parrilla',
    type: 'casa',
    zone: 'Nuñez',
    price: 1_480_000,
    currency: 'ARS',
    rooms: 5,
    bedrooms: 3,
    bathrooms: 3,
    sqm: 210,
    parking: true,
    pets: true,
    expenses: null,
    images: [
      u('photo-1600596542815-ffad4c1539a9'),
      u('photo-1600585154084-4e5f7c9c9e0c'),
      u('photo-1600566752355-35792a5efd85'),
      u('photo-1600047509807-ba8f99d2cdde'),
    ],
    description:
      'Casa desarrollada en PB y PA con entrada independiente. PB: living, cocina comedor, toilette y salida a patio con deck y parrilla. PA: tres dormitorios (principal en suite) y terraza lavadero. Cochera cubierta para un vehículo. Barrio familiar con excelente conectividad.',
    amenities: ['Parrilla', 'Patio', 'Terraza', 'Cochera', 'Lavarropas', 'Depósito'],
    featured: true,
    coords: [-34.554, -58.462],
    publishedAt: '2026-03-20',
  },
  {
    id: 'p05',
    slug: 'vicente-lopez-casa-jardin',
    title: 'Casa con jardín y pileta climatizada',
    type: 'casa',
    zone: 'Vicente López',
    price: 2_100_000,
    currency: 'ARS',
    rooms: 6,
    bedrooms: 4,
    bathrooms: 3,
    sqm: 280,
    parking: true,
    pets: true,
    expenses: null,
    images: [
      u('photo-1600585154340-be6160bdb1f3'),
      u('photo-1600596542815-ffad4c1539a9'),
      u('photo-1570129477492-45c003edd2cb'),
      u('photo-1600607687939-ce8a6c25118c'),
    ],
    description:
      'Propiedad premium en barrio cerrado con doble circulación. Amplio living con hogar a gas, cocina con office y despensa. Suite principal con hidromasaje. Jardín parquizado con pileta climatizada y iluminación de paisaje. Cochera doble semicubierta.',
    amenities: ['Pileta', 'Jardín', 'Hogar', 'Hidromasaje', 'Doble cochera', 'Riego automático'],
    featured: true,
    coords: [-34.525, -58.473],
    publishedAt: '2026-05-01',
  },
  {
    id: 'p06',
    slug: 'san-isidro-casa-family',
    title: 'Casa familiar cerca del río',
    type: 'casa',
    zone: 'San Isidro',
    price: 1_720_000,
    currency: 'ARS',
    rooms: 5,
    bedrooms: 3,
    bathrooms: 2,
    sqm: 240,
    parking: true,
    pets: true,
    expenses: null,
    images: [
      u('photo-1600566753089-00f7107bdd90'),
      u('photo-1600585154528-990dced4a0c2'),
      u('photo-1600215884584-fe18fd59c1d5'),
      u('photo-1600047509807-ba8f99d2cdde'),
    ],
    description:
      'Chalet tradicional con reforma integral de instalaciones. Living comedor diáfano, cocina clásica con mesada de granito. Dormitorios con vista al jardín. Quincho cerrado con parrilla y mesada. Entorno arbolado, a minutos del centro de San Isidro y accesos a Panamericana.',
    amenities: ['Quincho', 'Jardín', 'Parrilla', 'Cochera', 'Persianas', 'Mosquiteros'],
    featured: false,
    coords: [-34.47, -58.513],
    publishedAt: '2026-02-18',
  },
  {
    id: 'p07',
    slug: 'nordelta-casa-lagos',
    title: 'Casa con vista a lagos y muelle propio',
    type: 'casa',
    zone: 'Nordelta',
    price: 2_200_000,
    currency: 'ARS',
    rooms: 6,
    bedrooms: 4,
    bathrooms: 4,
    sqm: 320,
    parking: true,
    pets: true,
    expenses: null,
    images: [
      u('photo-1600607687644-c7171b42498f'),
      u('photo-1600596542815-ffad4c1539a9'),
      u('photo-1522708323590-d24dbb6b0267'),
      u('photo-1600585154084-4e5f7c9c9e0c'),
    ],
    description:
      'Residencia contemporánea sobre lote clave con orientación noroeste. Grandes ventanales, galería con deck húmedo y salida a muelle para embarcación menor. Dependencia de servicio, playroom y escritorio. Aire central y riego por aspersión. Seguridad perimetral del barrio.',
    amenities: ['Muelle', 'Deck', 'Playroom', 'Dependencia', 'Aire central', 'Riego'],
    featured: true,
    coords: [-34.3945, -58.6536],
    publishedAt: '2026-04-28',
  },
  {
    id: 'p08',
    slug: 'pilar-casa-quinta',
    title: 'Quinta moderna con parque y galpón',
    type: 'casa',
    zone: 'Pilar',
    price: 1_350_000,
    currency: 'ARS',
    rooms: 5,
    bedrooms: 3,
    bathrooms: 3,
    sqm: 260,
    parking: true,
    pets: true,
    expenses: null,
    images: [
      u('photo-1600585154340-be6160bdb1f3'),
      u('photo-1600566752355-35792a5efd85'),
      u('photo-1570129477492-45c003edd2cb'),
      u('photo-1560448204-e02f11c3d0e2'),
    ],
    description:
      'Casa de diseño en country con parque maduro de 1.500 m² aprox. Living integrado a galería con vidrios repartidos, cocina con isla y horno empotrado. Galpón / taller al fondo. Ideal familia numerosa o home office con estacionamiento para visitas.',
    amenities: ['Parque', 'Galpón', 'Galería', 'Horno empotrado', 'Cochera doble', 'Alarma'],
    featured: false,
    coords: [-34.458, -58.914],
    publishedAt: '2026-01-30',
  },
  {
    id: 'p09',
    slug: 'la-plata-depto-centro',
    title: 'Departamento céntrico a estrenar',
    type: 'departamento',
    zone: 'La Plata',
    price: 520_000,
    currency: 'ARS',
    rooms: 2,
    bedrooms: 1,
    bathrooms: 1,
    sqm: 48,
    parking: false,
    pets: false,
    expenses: 38_000,
    images: [
      u('photo-1600215874422-463e010272c0'),
      u('photo-1600047509807-ba8f99d2cdde'),
      u('photo-1600607687939-ce8a6c25118c'),
      u('photo-1600585154528-990dced4a0c2'),
    ],
    description:
      'Unidad a estrenar en edificio con terminaciones de calidad. Living comedor con cocina americana, dormitorio con placard y baño completo. Pisos porcelanato simil madera. Excelente ubicación a metros de 7 y 60, cerca de facultades y transporte.',
    amenities: ['A estrenar', 'Placard', 'Termotanque', 'Portero eléctrico', 'Balcón'],
    featured: false,
    coords: [-34.921, -57.954],
    publishedAt: '2026-03-05',
  },
  {
    id: 'p10',
    slug: 'palermo-hollywood-amoblado',
    title: 'Dos ambientes amoblado premium',
    type: 'departamento',
    zone: 'Palermo',
    price: 750_000,
    currency: 'ARS',
    rooms: 2,
    bedrooms: 1,
    bathrooms: 1,
    sqm: 52,
    parking: false,
    pets: false,
    expenses: 55_000,
    images: [
      u('photo-1600215884584-fe18fd59c1d5'),
      u('photo-1522708323590-d24dbb6b0267'),
      u('photo-1600566753089-00f7107bdd90'),
      u('photo-1600607687644-c7171b42498f'),
    ],
    description:
      'Departamento amoblado con diseño contemporáneo. Incluye sommier, sillón, smart TV, mesa de trabajo y cocina equipada con heladera inverter y microondas. Ideal estadías medias o expatriados. A pasos de Plaza Serrano y oferta gastronómica.',
    amenities: ['Amoblado', 'Wi‑Fi listo', 'Smart TV', 'Aire acond.', 'Seguridad'],
    featured: true,
    coords: [-34.579, -58.426],
    publishedAt: '2026-04-20',
  },
  {
    id: 'p11',
    slug: 'belgrano-casa-chalet',
    title: 'Chalet con techo de tejas y jardín',
    type: 'casa',
    zone: 'Belgrano',
    price: 1_950_000,
    currency: 'ARS',
    rooms: 6,
    bedrooms: 4,
    bathrooms: 3,
    sqm: 300,
    parking: true,
    pets: true,
    expenses: null,
    images: [
      u('photo-1600596542815-ffad4c1539a9'),
      u('photo-1600585154084-4e5f7c9c9e0c'),
      u('photo-1600215874422-463e010272c0'),
      u('photo-1600566752355-35792a5efd85'),
    ],
    description:
      'Chalet sobre lote propio con fachada clásica y ampliación posterior. Hall de recepción, living con hogar, comedor y cocina con office. PA: cuatro dormitorios, dos baños completos. Subsuelo con playroom y bodega. Jardín con riego y iluminación.',
    amenities: ['Hogar', 'Playroom', 'Office', 'Jardín', 'Bodega', 'Cochera'],
    featured: false,
    coords: [-34.56, -58.45],
    publishedAt: '2026-02-02',
  },
  {
    id: 'p12',
    slug: 'recoleta-mono-premium',
    title: 'Monoambiente dividido con amenities',
    type: 'departamento',
    zone: 'Recoleta',
    price: 650_000,
    currency: 'ARS',
    rooms: 1,
    bedrooms: 1,
    bathrooms: 1,
    sqm: 38,
    parking: false,
    pets: false,
    expenses: 62_000,
    images: [
      u('photo-1600047509807-ba8f99d2cdde'),
      u('photo-1600215884584-fe18fd59c1d5'),
      u('photo-1560448204-e02f11c3d0e2'),
      u('photo-1570129477492-45c003edd2cb'),
    ],
    description:
      'Monoambiente funcional con sector dormitorio diferenciado por mampara y placard completo. Edificio con piscina climatizada, gimnasio y laundry. Muy luminoso, piso alto contrafrente silencioso. Ideal estudiante o profesional joven.',
    amenities: ['Piscina', 'Gimnasio', 'Laundry', 'Sum', 'Seguridad 24 hs'],
    featured: false,
    coords: [-34.592, -58.395],
    publishedAt: '2026-03-15',
  },
  {
    id: 'p13',
    slug: 'palermo-chico-penthouse',
    title: 'Penthouse con terraza y jacuzzi',
    type: 'departamento',
    zone: 'Palermo',
    price: 1_890_000,
    currency: 'ARS',
    rooms: 4,
    bedrooms: 2,
    bathrooms: 2,
    sqm: 145,
    parking: true,
    pets: true,
    expenses: 185_000,
    images: [
      u('photo-1570129477492-45c003edd2cb'),
      u('photo-1600607687939-ce8a6c25118c'),
      u('photo-1600585154340-be6160bdb1f3'),
      u('photo-1600585154528-990dced4a0c2'),
    ],
    description:
      'Último piso con terraza exclusiva de 70 m² con jacuzzi, deck y pérgola bioclimática. Interior con living comedor de doble altura, cocina gourmet con isla y barra. Suite principal con vestidor y baño con doble mesada. Vista panorámica despejada.',
    amenities: ['Terraza', 'Jacuzzi', 'Vestidor', 'Cochera fija', 'Ascensor privado'],
    featured: true,
    coords: [-34.575, -58.422],
    publishedAt: '2026-05-08',
  },
  {
    id: 'p14',
    slug: 'vicente-lopez-depto-rio',
    title: 'Tres ambientes con vista al Río',
    type: 'departamento',
    zone: 'Vicente López',
    price: 1_050_000,
    currency: 'ARS',
    rooms: 3,
    bedrooms: 2,
    bathrooms: 2,
    sqm: 95,
    parking: true,
    pets: true,
    expenses: 110_000,
    images: [
      u('photo-1600566753089-00f7107bdd90'),
      u('photo-1600596542815-ffad4c1539a9'),
      u('photo-1600215874422-463e010272c0'),
      u('photo-1522708323590-d24dbb6b0267'),
    ],
    description:
      'Departamento con vista lateral al río desde living y suite. Cocina integrada con mesadas de cuarzo, lavadero independiente. Cochera fija en subsuelo. Edificio full amenities: piscina, sauna, sum y bicicletero. Zona Olivos-Vicente López con costanera a pasos.',
    amenities: ['Vista río', 'Piscina', 'Sauna', 'Sum', 'Cochera', 'Bicicletero'],
    featured: false,
    coords: [-34.528, -58.478],
    publishedAt: '2026-04-10',
  },
]

export function getPropertyBySlug(slug: string): Property | undefined {
  return properties.find((p) => p.slug === slug)
}

export function getFeaturedProperties(limit = 6): Property[] {
  return properties.filter((p) => p.featured).slice(0, limit)
}

export function getSimilarProperties(current: Property, limit = 3): Property[] {
  const pool = properties.filter((p) => p.id !== current.id)
  const sameZone = pool.filter((p) => p.zone === current.zone)
  const others = pool.filter((p) => p.zone !== current.zone)
  return [...sameZone, ...others].slice(0, limit)
}

export type PropertySort = 'price-asc' | 'price-desc' | 'recent'

export interface PropertyFilters {
  tipo?: '' | 'departamento' | 'casa'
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

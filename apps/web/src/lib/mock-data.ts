export type PropertySummary = {
  id: string;
  price: string;
  location: string;
  title: string;
  bedrooms: number;
  bathrooms: number;
  coveredM2: number;
  totalM2: number;
  badge?: string;
};

export const featuredZones = [
  {
    name: "Godoy Cruz",
    averagePrice: "USD 102.400",
    averagePerSquareMeter: "USD 742/m2",
    listings: 148,
  },
  {
    name: "Maipu",
    averagePrice: "USD 128.900",
    averagePerSquareMeter: "USD 698/m2",
    listings: 94,
  },
  {
    name: "Lujan de Cuyo",
    averagePrice: "USD 187.300",
    averagePerSquareMeter: "USD 915/m2",
    listings: 121,
  },
];

export const featuredProperties: PropertySummary[] = [
  {
    id: "385",
    price: "US$ 103.000",
    location: "Godoy Cruz, Mendoza",
    title: "Casa apta credito, 3 hab., cochera pasante y piscina",
    bedrooms: 3,
    bathrooms: 1,
    coveredM2: 134,
    totalM2: 230,
    badge: "Apto credito",
  },
  {
    id: "3371",
    price: "US$ 280.000",
    location: "Maipu, Mendoza",
    title: "Casa moderna en Terrunos de Araoz II",
    bedrooms: 3,
    bathrooms: 3,
    coveredM2: 247,
    totalM2: 555,
    badge: "Piscina",
  },
  {
    id: "142",
    price: "US$ 130.000",
    location: "Godoy Cruz, Mendoza",
    title: "Barrio Arizu, excelente ubicacion y propuestas",
    bedrooms: 3,
    bathrooms: 3,
    coveredM2: 198,
    totalM2: 200,
    badge: "Permuta",
  },
];

export const adminStats = [
  { label: "Avisos cargados", value: "6.102" },
  { label: "Actualizados hoy", value: "124" },
  { label: "Zonas monitoreadas", value: "18" },
  { label: "Scrapeos exitosos", value: "96%" },
];

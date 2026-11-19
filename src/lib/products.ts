export type Product = {
  id: string;
  name: string;
  category: string;
  description: string;
  price: number;
  badge?: string;
};

export const demoProducts: Product[] = [
  {
    id: "aceite-sintetico",
    name: "Aceite sintético 5W-30",
    category: "Lubricantes",
    description: "Protección avanzada para motores de alto desempeño.",
    price: 289,
    badge: "Más vendido",
  },
  {
    id: "balatas-ceramicas",
    name: "Balatas cerámicas",
    category: "Frenos",
    description: "Frenado suave, silencioso y con menor generación de polvo.",
    price: 780,
    badge: "Calidad premium",
  },
  {
    id: "filtro-aire",
    name: "Filtro de aire universal",
    category: "Filtros",
    description: "Flujo de aire óptimo para el cuidado de tu motor.",
    price: 195,
  },
  {
    id: "bujia-iridium",
    name: "Bujía de iridio",
    category: "Motor",
    description: "Encendido confiable y larga vida útil.",
    price: 145,
    badge: "Recomendado",
  },
  {
    id: "anticongelante",
    name: "Anticongelante 3.78 L",
    category: "Lubricantes",
    description: "Fórmula de larga duración para todo tipo de clima.",
    price: 220,
  },
  {
    id: "filtro-aceite",
    name: "Filtro de aceite",
    category: "Filtros",
    description: "Filtración eficiente para mantener el motor limpio.",
    price: 120,
  },
];

export const categories = ["Todos", "Lubricantes", "Frenos", "Filtros", "Motor"];

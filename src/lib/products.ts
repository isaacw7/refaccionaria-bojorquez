export type Product = {
  id: string;
  name: string;
  category: string;
  description: string;
  price: number | null;
  badge?: string;
  code?: string;
  brands?: string[];
  model?: string;
  year?: string;
  image?: string;
};

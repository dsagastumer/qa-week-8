import { query } from './db';

export type Product = {
  id: number;
  name: string;
  price: number;
  created_at: string;
};

export async function createProduct(name: string, price: number): Promise<Product> {
  if (!name || price == null) throw new Error('name y price son requeridos');
  const { rows } = await query<Product>(
    `INSERT INTO products (name, price)
     VALUES ($1, $2)
     RETURNING id, name, price, created_at`,
    [name, price]
  );
  const p = rows[0] as any;         
  p.price = Number(p.price);        
  return p as Product;
}

export async function getProducts(): Promise<Product[]> {
  const { rows } = await query<Product>(
    `SELECT id, name, price, created_at
     FROM products
     ORDER BY id DESC`
  );
  // Convertir NUMERIC a number en todos
  return rows.map(r => ({ ...r, price: Number((r as any).price) }));
}
